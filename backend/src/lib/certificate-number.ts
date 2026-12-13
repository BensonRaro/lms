import { randomBytes } from "node:crypto";

/**
 * Unambiguous base-32 alphabet: no I, O, 0 or 1, so a certificate number can be
 * read from a printed page or dictated over the phone without confusion.
 */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 8;

/** Shape the model and the route param expect, e.g. `LUM-2026-7K3QM9XZ`. */
export const CERTIFICATE_NUMBER_PATTERN =
  /^LUM-\d{4}-[A-HJ-NP-Z2-9]{8}$/;

/**
 * `LUM-<issue year>-<8 random characters>`. 256 is divisible by the 32-character
 * alphabet, so every character is uniformly distributed. Uniqueness is still
 * enforced by the model's unique index; callers retry on a collision.
 */
export function generateCertificateNumber(issuedAt = new Date()) {
  const bytes = randomBytes(CODE_LENGTH);
  let code = "";

  for (const byte of bytes) {
    code += ALPHABET.charAt(byte % ALPHABET.length);
  }

  return `LUM-${issuedAt.getUTCFullYear()}-${code}`;
}

export function isCertificateNumber(value: string) {
  return CERTIFICATE_NUMBER_PATTERN.test(value);
}
