// Request guards that read the bearer token and enforce sign-in and admin access.
import type { IncomingMessage } from "node:http";
import type { Role } from "../models/types";
import { HttpError } from "../utils/http";
import { verifyToken } from "./credentials";

export interface AuthContext {
  userId: string;
  role: Role;
}

function bearerToken(req: IncomingMessage): string | null {
  const header = req.headers["authorization"];
  const value = Array.isArray(header) ? header[0] : header;
  if (!value || !value.startsWith("Bearer ")) {
    return null;
  }
  return value.slice("Bearer ".length).trim();
}

export function authenticate(req: IncomingMessage): AuthContext | null {
  const token = bearerToken(req);
  if (!token) {
    return null;
  }
  const claims = verifyToken(token);
  return claims ? { userId: claims.sub, role: claims.role } : null;
}

export function requireUser(req: IncomingMessage): AuthContext {
  const auth = authenticate(req);
  if (!auth) {
    throw new HttpError(401, "Authentication required");
  }
  return auth;
}

export function requireAdmin(req: IncomingMessage): AuthContext {
  const auth = requireUser(req);
  if (auth.role !== "admin") {
    throw new HttpError(403, "Admin access required");
  }
  return auth;
}
