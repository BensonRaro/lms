import { createHash } from "node:crypto";

/**
 * Cloudinary delivery-URL signature: the first eight characters of a URL-safe
 * base64 SHA-1 digest of the signed path followed by the API secret. Covers
 * versions, public ids and transformations exactly as they appear in the URL.
 */
export function cloudinaryUrlSignature(path: string, apiSecret: string) {
  return createHash("sha1")
    .update(`${path}${apiSecret}`)
    .digest("base64url")
    .slice(0, 8);
}
