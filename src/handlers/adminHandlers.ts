// Admin endpoints for order management.
import { requireAdmin } from "../auth/middleware";
import type { Order } from "../models/types";
import type { RequestContext } from "../router";
import { findOrder, listAllOrders, markOrder } from "../services/orderService";
import { formatCents } from "../utils/money";
import { HttpError, sendJson } from "../utils/http";

function toExportRow(order: Order): string {
  return [order.number, order.id, order.userId, order.status, formatCents(order.totalCents)].join(",");
}

export function listOrdersAdmin(ctx: RequestContext): void {
  requireAdmin(ctx.req);
  sendJson(ctx.res, 200, { orders: listAllOrders() });
}

export function cancelOrderAdmin(ctx: RequestContext): void {
  requireAdmin(ctx.req);
  const order = findOrder(ctx.params.id);
  if (!order) {
    throw new HttpError(404, "Order not found");
  }
  sendJson(ctx.res, 200, { order: markOrder(order.id, "cancelled", order.paymentId) });
}

export function exportOrders(ctx: RequestContext): void {
  const exported = listAllOrders().map(toExportRow);
  ctx.res.statusCode = 200;
  ctx.res.setHeader("content-type", "text/csv; charset=utf-8");
  ctx.res.end(["number,id,user,status,total", ...exported].join("\n"));
}
