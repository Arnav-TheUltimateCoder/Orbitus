const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { authenticateToken, JWT_SECRET } = require("../middleware/auth");
const { verifyTOTP, generateSecret } = require("../utils/totp");
const {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} = require("@simplewebauthn/server");

const router = express.Router();
const challengeCache = new Map(); // Simple server memory cache for WebAuthn challenges

// === 1. Standard Login Endpoint ===
router.post("/login", async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Username/Email and password required" });
  }

  try {
    const user = await db.get("SELECT * FROM users WHERE email = ? OR username = ?", [username, username]);
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Role safety guard
    if (role && user.role !== role) {
      return res.status(401).json({ error: `Account exists but is not registered as: ${role}` });
    }

    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword && user.password !== "oauth-user-no-pwd") {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    // Check if 2FA is active for this user
    if (user.totp_enabled === 1) {
      return res.json({
        require2FA: true,
        userId: user.id
      });
    }

    // If no 2FA, complete login immediately
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: { id: user.id, email: user.email, role: user.role, name: user.name }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// === 2. TOTP 2FA Endpoints ===

// Generate secret and QR code for Authenticator Setup
router.get("/totp/setup", authenticateToken, async (req, res) => {
  try {
    const secret = generateSecret();
    await db.run("UPDATE users SET totp_secret = ? WHERE id = ?", [secret, req.user.id]);
    
    // Generate Google Authenticator standard OTPAuth QR data
    const otpAuthUrl = `otpauth://totp/Orbitus:${req.user.email}?secret=${secret}&issuer=OrbitusSaaS`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(otpAuthUrl)}`;
    
    res.json({ secret, qrUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate 2FA secret" });
  }
});

// Verify code and activate 2FA
router.post("/totp/verify", authenticateToken, async (req, res) => {
  const { code } = req.body;
  if (!code) return res.status(400).json({ error: "Verification code required" });

  try {
    const user = await db.get("SELECT totp_secret FROM users WHERE id = ?", [req.user.id]);
    if (!user || !user.totp_secret) {
      return res.status(400).json({ error: "2FA setup has not been initialized" });
    }

    const isVerified = verifyTOTP(code, user.totp_secret);
    if (isVerified) {
      await db.run("UPDATE users SET totp_enabled = 1 WHERE id = ?", [req.user.id]);
      res.json({ verified: true });
    } else {
      res.status(400).json({ error: "Invalid verification code. Please check your authenticator." });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Verification error" });
  }
});

// Verify 2FA during Login Pipeline
router.post("/totp/login-verify", async (req, res) => {
  const { userId, code } = req.body;
  if (!userId || !code) return res.status(400).json({ error: "Session and code required" });

  try {
    const user = await db.get("SELECT * FROM users WHERE id = ?", [userId]);
    if (!user || !user.totp_secret) {
      return res.status(400).json({ error: "Invalid login session" });
    }

    const isVerified = verifyTOTP(code, user.totp_secret);
    if (isVerified) {
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: "24h" }
      );
      res.json({
        token,
        user: { id: user.id, email: user.email, role: user.role, name: user.name }
      });
    } else {
      res.status(400).json({ error: "Invalid 2FA verification code." });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "2FA verification error" });
  }
});

// Disable 2FA
router.post("/totp/disable", authenticateToken, async (req, res) => {
  try {
    await db.run("UPDATE users SET totp_enabled = 0, totp_secret = NULL WHERE id = ?", [req.user.id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to disable 2FA" });
  }
});

// === 3. WebAuthn Passkeys Endpoints ===

// Generate registration options (Credentials creation challenge)
router.post("/passkey/register-options", authenticateToken, async (req, res) => {
  const rpID = req.headers.host.split(":")[0];
  
  try {
    const options = await generateRegistrationOptions({
      rpName: "Orbitus SaaS Portal",
      rpID,
      userID: Buffer.from(req.user.id.toString()),
      userName: req.user.email,
      userDisplayName: req.user.name,
      attestationType: "none",
      authenticatorSelection: {
        residentKey: "required",
        userVerification: "preferred"
      }
    });

    challengeCache.set(`reg-${req.user.id}`, options.challenge);
    res.json(options);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to create passkey challenge" });
  }
});

// Verify and save credential
router.post("/passkey/register-verify", authenticateToken, async (req, res) => {
  const rpID = req.headers.host.split(":")[0];
  const origin = `${req.protocol}://${req.headers.host}`;
  const challenge = challengeCache.get(`reg-${req.user.id}`);

  try {
    const verification = await verifyRegistrationResponse({
      response: req.body,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID
    });

    if (verification.verified) {
      const { credentialID, credentialPublicKey, counter } = verification.registrationInfo;
      const pubKeyB64 = Buffer.from(credentialPublicKey).toString("base64");
      
      // Save credentials in relational store
      await db.run(
        "INSERT INTO passkeys (id, user_id, public_key, counter, transports) VALUES (?, ?, ?, ?, ?)",
        [credentialID, req.user.id, pubKeyB64, counter, JSON.stringify(req.body.response.transports || [])]
      );
      
      res.json({ verified: true });
    } else {
      res.status(400).json({ error: "Passkey verification failed" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Passkey registration verify error" });
  } finally {
    challengeCache.delete(`reg-${req.user.id}`);
  }
});

// Generate authentication options (Login assertion challenge)
router.post("/passkey/login-options", async (req, res) => {
  const { username } = req.body;
  if (!username) return res.status(400).json({ error: "Username/Email required" });

  const rpID = req.headers.host.split(":")[0];

  try {
    const user = await db.get("SELECT * FROM users WHERE email = ? OR username = ?", [username, username]);
    if (!user) return res.status(404).json({ error: "User not found" });

    const passkeys = await db.all("SELECT * FROM passkeys WHERE user_id = ?", [user.id]);
    if (passkeys.length === 0) {
      return res.status(400).json({ error: "No passkeys registered for this account" });
    }

    const options = await generateAuthenticationOptions({
      rpID,
      allowCredentials: passkeys.map(pk => ({
        id: pk.id,
        type: "public-key",
        transports: JSON.parse(pk.transports || "[]")
      })),
      userVerification: "preferred"
    });

    challengeCache.set(`login-${user.id}`, options.challenge);
    res.json({ options, userId: user.id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to generate login options" });
  }
});

// Verify authentication assertions and sign token
router.post("/passkey/login-verify", async (req, res) => {
  const { userId, response } = req.body;
  if (!userId || !response) return res.status(400).json({ error: "Invalid challenge response payload" });

  const rpID = req.headers.host.split(":")[0];
  const origin = `${req.protocol}://${req.headers.host}`;
  const challenge = challengeCache.get(`login-${userId}`);

  try {
    const user = await db.get("SELECT * FROM users WHERE id = ?", [userId]);
    const pk = await db.get("SELECT * FROM passkeys WHERE id = ? AND user_id = ?", [response.id, userId]);
    
    if (!user || !pk) {
      return res.status(400).json({ error: "Security key verification matching mismatch" });
    }

    const verification = await verifyAuthenticationResponse({
      response,
      expectedChallenge: challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      authenticator: {
        credentialID: pk.id,
        credentialPublicKey: Buffer.from(pk.public_key, "base64"),
        counter: pk.counter
      }
    });

    if (verification.verified) {
      // Update signature counter
      await db.run("UPDATE passkeys SET counter = ? WHERE id = ?", [verification.authenticationInfo.newCounter, pk.id]);

      // Complete login
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, name: user.name },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      res.json({
        verified: true,
        token,
        user: { id: user.id, email: user.email, role: user.role, name: user.name }
      });
    } else {
      res.status(400).json({ error: "Passkey assertion check failed" });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Passkey verification check failed" });
  } finally {
    challengeCache.delete(`login-${userId}`);
  }
});

// === 4. Real Google OAuth SSO Endpoints ===

// Google consent redirect
router.get("/google", (req, res) => {
  const clientID = process.env.GOOGLE_CLIENT_ID;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.headers.host}/api/auth/google/callback`;

  if (!clientID) {
    // If no client credentials configured, route to mock chooser with instructions
    return res.redirect(`/oauth-mock.html?error=no_credentials`);
  }

  const url = `https://accounts.google.com/o/oauth2/v2/auth?` +
    `client_id=${clientID}&` +
    `redirect_uri=${encodeURIComponent(callbackURL)}&` +
    `response_type=code&` +
    `scope=openid%20profile%20email&` +
    `state=oauth-state`;
    
  res.redirect(url);
});

// Google OAuth callback receiver
router.get("/google/callback", async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect(`/login.html?error=${encodeURIComponent("Google auth canceled")}`);

  const clientID = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const callbackURL = process.env.GOOGLE_CALLBACK_URL || `${req.protocol}://${req.headers.host}/api/auth/google/callback`;

  try {
    // Exchange auth code for google profile tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientID,
        client_secret: clientSecret,
        redirect_uri: callbackURL,
        grant_type: "authorization_code"
      })
    });

    const tokens = await tokenRes.json();
    if (!tokens.id_token) {
      throw new Error(tokens.error_description || tokens.error || "Failed token exchange");
    }

    const decoded = jwt.decode(tokens.id_token);
    const email = decoded.email;
    const name = decoded.name || email.split("@")[0];

    // Find user by email or auto-create account
    let user = await db.get("SELECT * FROM users WHERE email = ?", [email]);
    if (!user) {
      const role = email.includes("admin") ? "admin" : "teacher";
      const tempPassword = bcrypt.hashSync("oauth-user-no-pwd", 8);
      
      const result = await db.run(
        "INSERT INTO users (email, username, password, role, name) VALUES (?, ?, ?, ?, ?)",
        [email, email.split("@")[0], tempPassword, role, name]
      );
      user = { id: result.lastID, email, role, name, totp_enabled: 0 };
    }

    // Check 2FA
    if (user.totp_enabled === 1) {
      return res.redirect(`/login.html?require2fa=true&userId=${user.id}`);
    }

    // Sign APP session token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.redirect(`/login.html?token=${token}&user=${encodeURIComponent(JSON.stringify(user))}`);
  } catch (err) {
    console.error("Google callback exchange error:", err);
    res.redirect(`/login.html?error=${encodeURIComponent(err.message)}`);
  }
});

// === 5. Session Validation Helper ===
router.get("/me", authenticateToken, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
