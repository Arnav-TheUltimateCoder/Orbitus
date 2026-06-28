const crypto = require("crypto");

/**
 * Decodes a base32 encoded string into a Buffer.
 * Compatible with RFC 4648 base32 alphabet.
 */
function base32Decode(str) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const cleaned = str.replace(/=+$/, "").toUpperCase().replace(/\s/g, "");
  const len = cleaned.length;
  const buffer = Buffer.alloc(Math.floor(len * 5 / 8));
  
  let bits = 0;
  let value = 0;
  let index = 0;

  for (let i = 0; i < len; i++) {
    const val = alphabet.indexOf(cleaned[i]);
    if (val === -1) {
      throw new Error(`Invalid Base32 character: ${cleaned[i]}`);
    }
    value = (value << 5) | val;
    bits += 5;
    
    if (bits >= 8) {
      buffer[index++] = (value >> (bits - 8)) & 0xff;
      bits -= 8;
    }
  }
  return buffer;
}

/**
 * Generates a 6-digit TOTP token using HMAC-SHA1.
 * @param {string} secret Base32 secret string.
 * @param {number} [timeStepOffset=0] Time step offset to check clock drift.
 * @returns {string} 6-digit TOTP token.
 */
function generateTOTP(secret, timeStepOffset = 0) {
  const key = base32Decode(secret);
  const epoch = Math.floor(Date.now() / 1000 / 30) + timeStepOffset;
  
  // Convert epoch number to 8-byte big-endian buffer
  const buffer = Buffer.alloc(8);
  let temp = epoch;
  for (let i = 7; i >= 0; i--) {
    buffer[i] = temp & 0xff;
    temp = Math.floor(temp / 256);
  }

  // HMAC-SHA1
  const hmac = crypto.createHmac("sha1", key);
  hmac.update(buffer);
  const hash = hmac.digest();

  // Dynamic Truncation (RFC 4226)
  const offset = hash[19] & 0xf;
  const binary = ((hash[offset] & 0x7f) << 24) |
                 ((hash[offset + 1] & 0xff) << 16) |
                 ((hash[offset + 2] & 0xff) << 8) |
                 (hash[offset + 3] & 0xff);

  let otp = (binary % 1000000).toString();
  while (otp.length < 6) {
    otp = "0" + otp;
  }
  return otp;
}

/**
 * Verifies a 6-digit TOTP token against a base32 secret.
 * Allows a clock drift window of +/- 1 time step (30 seconds).
 * @param {string} code 6-digit code entered by user.
 * @param {string} secret Base32 secret key.
 * @returns {boolean} True if code is valid.
 */
function verifyTOTP(code, secret) {
  if (!code || !secret) return false;
  const cleanedCode = code.replace(/\s/g, "");
  if (cleanedCode.length !== 6 || isNaN(cleanedCode)) return false;

  for (let offset = -1; offset <= 1; offset++) {
    if (generateTOTP(secret, offset) === cleanedCode) {
      return true;
    }
  }
  return false;
}

/**
 * Generates a secure random base32 secret key (16 characters).
 */
function generateSecret() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const bytes = crypto.randomBytes(10);
  let secret = "";
  for (let i = 0; i < bytes.length; i++) {
    secret += alphabet[bytes[i] % alphabet.length];
  }
  return secret;
}

module.exports = {
  verifyTOTP,
  generateSecret,
  generateTOTP
};
