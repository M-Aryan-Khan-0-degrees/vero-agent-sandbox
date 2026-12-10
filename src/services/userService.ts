// Accounts: registration, login and user lookups.
import { hashPassword, issueToken, verifyPassword } from "../auth/credentials";
import { db, newId } from "../db/database";
import type { Role, User } from "../models/types";
import { HttpError } from "../utils/http";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export function toPublicUser(user: User): PublicUser {
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export function findUserByEmail(email: string): User | undefined {
  return db.users.find((user) => user.email === email)[0];
}

export function getUser(id: string): User | undefined {
  return db.users.get(id);
}

export function registerUser(email: string, name: string, password: string): PublicUser {
  if (password.length < 8) {
    throw new HttpError(400, "Password must have at least 8 characters");
  }
  if (findUserByEmail(email)) {
    throw new HttpError(409, "Email is already registered");
  }
  const user = db.users.insert({
    id: newId("usr"),
    email,
    name,
    role: "customer",
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  });
  return toPublicUser(user);
}

export function login(email: string, password: string): { token: string; user: PublicUser } {
  const user = findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new HttpError(401, "Invalid email or password");
  }
  return { token: issueToken(user.id, user.role), user: toPublicUser(user) };
}
