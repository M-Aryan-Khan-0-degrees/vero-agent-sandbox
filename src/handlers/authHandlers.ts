// Auth endpoints: register, login and "who am I".
import { requireUser } from "../auth/middleware";
import type { RequestContext } from "../router";
import { getUser, login, registerUser, toPublicUser } from "../services/userService";
import { HttpError, readJsonBody, sendJson } from "../utils/http";
import { requireEmail, requireString } from "../utils/validate";

export async function register(ctx: RequestContext): Promise<void> {
  const body = await readJsonBody(ctx.req);
  const user = registerUser(requireEmail(body.email), requireString(body.name, "name", 100), requireString(body.password, "password"));
  sendJson(ctx.res, 201, { user });
}

export async function loginHandler(ctx: RequestContext): Promise<void> {
  const body = await readJsonBody(ctx.req);
  const result = login(requireEmail(body.email), requireString(body.password, "password"));
  sendJson(ctx.res, 200, result);
}

export function me(ctx: RequestContext): void {
  const auth = requireUser(ctx.req);
  const user = getUser(auth.userId);
  if (!user) {
    throw new HttpError(401, "Account no longer exists");
  }
  sendJson(ctx.res, 200, { user: toPublicUser(user) });
}
