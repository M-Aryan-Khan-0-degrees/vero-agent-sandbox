// Account endpoints: wishlist and payment receipts.
import { requireUser } from "../auth/middleware";
import type { Router, RequestContext } from "../router";
import { findOrder } from "../services/orderService";
import { recordGatewayCall } from "../services/paymentAudit";
import { paymentsForOrder } from "../services/paymentService";
import { addToWishlist, describeItem, listWishlist } from "../services/wishlistService";
import { HttpError, readJsonBody, sendJson } from "../utils/http";
import { paginate } from "../utils/paging";
import { intFromQuery, requireString } from "../utils/validate";

const DEFAULT_PAGE_SIZE = 10;

function listWishlistHandler(ctx: RequestContext): void {
  const auth = requireUser(ctx.req);
  const page = intFromQuery(ctx.query.get("page"), 1);
  const pageSize = intFromQuery(ctx.query.get("pageSize"), DEFAULT_PAGE_SIZE);
  const items = listWishlist(auth.userId).map(describeItem);
  sendJson(ctx.res, 200, paginate(items, page, pageSize));
}

async function addWishlistHandler(ctx: RequestContext): Promise<void> {
  const auth = requireUser(ctx.req);
  const body = await readJsonBody(ctx.req);
  const productIds = addToWishlist(auth.userId, requireString(body.productId, "productId"));
  sendJson(ctx.res, 201, { productIds });
}

function wishlistItemHandler(ctx: RequestContext): void {
  requireUser(ctx.req);
  sendJson(ctx.res, 200, { item: describeItem(ctx.params.productId) });
}

function receiptHandler(ctx: RequestContext): void {
  const auth = requireUser(ctx.req);
  const order = findOrder(ctx.params.orderId);
  if (!order || order.userId !== auth.userId) {
    throw new HttpError(404, "Order not found");
  }
  recordGatewayCall(order.id, order.totalCents);
  sendJson(ctx.res, 200, {
    number: order.number,
    lines: order.lines,
    totalCents: order.totalCents,
    payments: paymentsForOrder(order.id),
  });
}

export function registerAccountRoutes(router: Router): void {
  router.add("GET", "/account/wishlist", listWishlistHandler);
  router.add("POST", "/account/wishlist", addWishlistHandler);
  router.add("GET", "/account/wishlist/:productId", wishlistItemHandler);
  router.add("GET", "/account/receipts/:orderId", receiptHandler);
}
