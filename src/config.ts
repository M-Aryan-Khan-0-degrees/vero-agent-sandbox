// Runtime configuration read from environment variables.
import { randomBytes } from "node:crypto";

function readEnv(name: string, fallback: string): string {
  const value = process.env[name];
  return value === undefined || value === "" ? fallback : value;
}

export const config = {
  port: Number(readEnv("PORT", "3000")),
  logLevel: readEnv("LOG_LEVEL", "info"),
  // Tokens signed with a random key stop working after a restart unless TOKEN_SECRET is set.
  tokenSecret: readEnv("TOKEN_SECRET", randomBytes(32).toString("hex")),
  sessionTtlMs: 8 * 60 * 60 * 1000,
  currency: "USD",
  taxPercent: 5,
  lowStockThreshold: 10,
  maxPageSize: 50,
};
