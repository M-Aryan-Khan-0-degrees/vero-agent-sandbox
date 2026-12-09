// Report endpoints for admins.
import { requireAdmin } from "../auth/middleware";
import type { RequestContext } from "../router";
import { salesSummary, stockWarnings, topProducts } from "../services/reportService";
import { sendJson } from "../utils/http";
import { intFromQuery } from "../utils/validate";

export function salesReport(ctx: RequestContext): void {
  requireAdmin(ctx.req);
  sendJson(ctx.res, 200, { summary: salesSummary() });
}

export function topProductsReport(ctx: RequestContext): void {
  requireAdmin(ctx.req);
  const limit = Math.min(intFromQuery(ctx.query.get("limit"), 5), 20);
  sendJson(ctx.res, 200, { products: topProducts(limit) });
}

export function lowStockReport(ctx: RequestContext): void {
  requireAdmin(ctx.req);
  sendJson(ctx.res, 200, { products: stockWarnings() });
}
