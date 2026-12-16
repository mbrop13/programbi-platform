import assert from "node:assert/strict";
import {
  decryptGiftToken,
  encryptGiftToken,
  generateBuyerCouponCode,
  generateGiftToken,
  hashGiftToken,
  signGiftActionToken,
  signGiftVerifiedCookie,
  verifyGiftActionToken,
  verifyGiftVerifiedCookie,
} from "@/lib/regalos/crypto";

// 1. Entropía >= 128 bits (24 bytes base64url = 192 bits, 32 chars)
const t1 = generateGiftToken();
const t2 = generateGiftToken();
assert.ok(t1.length >= 22, "Token debe tener al menos 22 caracteres (128+ bits)");
assert.notEqual(t1, t2, "Tokens consecutivos deben ser distintos");

// 2. Hash SHA-256 determinista
const h1 = hashGiftToken(t1);
const h1Repeat = hashGiftToken(` ${t1} `);
assert.equal(h1.length, 64);
assert.equal(h1, h1Repeat);
assert.notEqual(h1, t1);

// 3. Cifrado AES-256-GCM reversible solo en servidor
const cipher = encryptGiftToken(t1);
assert.notEqual(cipher, t1);
assert.equal(decryptGiftToken(cipher), t1);
assert.equal(decryptGiftToken("tampered.cipher.text"), null);

// 4. Código cupón comprador
const code = generateBuyerCouponCode();
assert.match(code, /^REG-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);

// 5. Firmas HMAC de acciones y cookie de verificación
const sig = signGiftActionToken("gift-uuid-123", "cert", 60);
assert.equal(verifyGiftActionToken("gift-uuid-123", "cert", sig), true);
assert.equal(verifyGiftActionToken("gift-uuid-123", "edit_recipient", sig), false);
assert.equal(verifyGiftActionToken("other-id", "cert", sig), false);

const cookie = signGiftVerifiedCookie(h1, 60);
assert.equal(verifyGiftVerifiedCookie(cookie, h1), true);
assert.equal(verifyGiftVerifiedCookie(cookie, hashGiftToken(t2)), false);

console.log("✔ tokens.test.ts");
