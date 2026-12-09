// Input validation helpers. Every failure becomes a 400 response.
import { HttpError } from "./http";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function requireString(value: unknown, field: string, maxLength = 200): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `${field} is required`);
  }
  if (value.length > maxLength) {
    throw new HttpError(400, `${field} is too long`);
  }
  return value.trim();
}

export function requireInt(value: unknown, field: string, min = 1, max = 10_000): number {
  if (typeof value !== "number" || !Number.isInteger(value)) {
    throw new HttpError(400, `${field} must be a whole number`);
  }
  if (value < min || value > max) {
    throw new HttpError(400, `${field} must be between ${min} and ${max}`);
  }
  return value;
}

export function requireEmail(value: unknown): string {
  const email = requireString(value, "email").toLowerCase();
  if (!EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, "email is not valid");
  }
  return email;
}

export function intFromQuery(raw: string | null, fallback: number): number {
  if (raw === null) {
    return fallback;
  }
  const parsed = Number.parseInt(raw, 10);
  return Number.isNaN(parsed) || parsed < 1 ? fallback : parsed;
}
