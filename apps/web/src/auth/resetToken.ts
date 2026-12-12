import { createHash, randomBytes } from "node:crypto";

export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // one hour
export const MAX_RESET_REQUESTS_PER_HOUR = 3;

/** 256 bits of randomness, URL-safe. This is what goes in the email link. */
export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}

/** What the database stores. A leaked database row cannot be turned back into a working link. */
export function hashResetToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
