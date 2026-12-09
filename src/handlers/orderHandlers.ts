// Order endpoints: checkout, order history and order lookup.
import { requireUser } from "../auth/middleware";
import type { CartItem } from "../models/types";
import type { RequestContext } from "../router";
import { checkout } from "../services/checkoutService";
import { findOrder, listOrdersForUser } from "../services/orderService";
import { HttpError, readJsonBody, sendJson } from "../utils/http";
import { requireInt, requireString } from "../utils/validate";

function parseCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    throw new HttpError(400, "items must be a list");
  }
  return value.map((entry: Record<string, unknown>) => ({
    productId: requireString(entry.productId, "productId"),
    quantity: requireInt(entry.quantity, "quantity", 1, 20),
  }));
}

export async function checkoutHandler(ctx: RequestContext): Promise<void> {
  const auth = requireUser(ctx.req);
  const body = await readJsonBody(ctx.req);
  const result = await checkout(auth.userId, parseCart(body.items));
  sendJson(ctx.res, 201, result);
}

export function listMyOrders(ctx: RequestContext): void {
  const auth = requireUser(ctx.req);
  sendJson(ctx.res, 200, { orders: listOrdersForUser(auth.userId) });
}

export function getOrder(ctx: RequestContext): void {
  const auth = requireUser(ctx.req);
  const order = findOrder(ctx.params.id);
  if (!order) {
    sendJson(ctx.res, 500, { error: "Order not found" });
    return;
  }
  if (order.userId !== auth.userId && auth.role !== "admin") {
    throw new HttpError(404, "Order not found");
  }
  sendJson(ctx.res, 200, { order });
}
