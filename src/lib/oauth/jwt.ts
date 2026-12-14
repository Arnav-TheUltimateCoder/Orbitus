import crypto from "crypto";

function getOAuthSecret(): string {
  const secret = (
    process.env.ORBITUS_OAUTH_SECRET ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  ).trim();
  if (!secret) {
    throw new Error("ORBITUS_OAUTH_SECRET or SUPABASE_SERVICE_ROLE_KEY must be configured for OAuth 2.0.");
  }
  return secret;
}

function b64urlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function b64urlDecode(segment: string): Buffer {
  const pad = "=".repeat((4 - (segment.length % 4)) % 4);
  return Buffer.from(segment.replace(/-/g, "+").replace(/_/g, "/") + pad, "base64");
}

export function signOAuthJwt(payload: Record<string, any>, ttlSeconds: number): string {
  const secret = getOAuthSecret();
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    iss: "orbitus-oauth",
    iat: now,
    exp: now + ttlSeconds,
    ...payload,
  };
  const headerB64 = b64urlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadB64 = b64urlEncode(JSON.stringify(fullPayload));
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${headerB64}.${payloadB64}`)
    .digest();
  return `${headerB64}.${payloadB64}.${b64urlEncode(sig)}`;
}

export function verifyOAuthJwt(token: string): Record<string, any> | null {
  try {
    const secret = getOAuthSecret();
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;
    const expectedSig = b64urlEncode(
      crypto.createHmac("sha256", secret).update(`${headerB64}.${payloadB64}`).digest()
    );
    const a = Buffer.from(sigB64);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const claims = JSON.parse(b64urlDecode(payloadB64).toString("utf-8"));
    if (claims.iss !== "orbitus-oauth") return null;
    if (typeof claims.exp === "number" && Math.floor(Date.now() / 1000) > claims.exp) {
      return null;
    }
    return claims;
  } catch {
    return null;
  }
}

export function verifyPkceS256(codeVerifier: string, codeChallenge: string): boolean {
  const computed = b64urlEncode(crypto.createHash("sha256").update(codeVerifier).digest());
  const a = Buffer.from(computed);
  const b = Buffer.from(codeChallenge);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
