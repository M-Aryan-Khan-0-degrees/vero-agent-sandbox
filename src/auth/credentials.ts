// Password hashing (scrypt) and signed, expiring session tokens (HMAC-SHA256).
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { config } from "../config";
import type { Role } from "../models/types";

const KEY_LENGTH = 32;

export interface TokenClaims {
  sub: string;
  role: Role;
  exp: number;
}

export function hashPassword(plain: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(plain, salt, KEY_LENGTH).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(plain: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) {
    return false;
  }
  const candidate = scryptSync(plain, salt, KEY_LENGTH);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}

function sign(payload: string): string {
  return createHmac("sha256", config.tokenSecret).update(payload).digest("base64url");
}

export function issueToken(userId: string, role: Role): string {
  const claims: TokenClaims = { sub: userId, role, exp: Date.now() + config.sessionTtlMs };
  const payload = Buffer.from(JSON.stringify(claims), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token: string): TokenClaims | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) {
    return null;
  }
  const expected = Buffer.from(sign(payload), "utf8");
  const actual = Buffer.from(signature, "utf8");
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }
  try {
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenClaims;
    return claims.exp > Date.now() ? claims : null;
  } catch {
    return null;
  }
}
