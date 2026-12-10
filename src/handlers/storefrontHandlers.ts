// Storefront endpoints added with the search and quick-buy feature.
import { requireUser } from "../auth/middleware";
import type { RequestContext } from "../router";
import { requireProduct } from "../services/catalogService";
import { settleOrder } from "../services/checkoutService";
import { createOrder } from "../services/orderService";
import { searchProducts } from "../services/searchService";
import { HttpError, readJsonBody, sendJson } from "../utils/http";
import { requireInt, requireString } from "../utils/validate";

const MIN_SEARCH_LENGTH = 2;

export function searchCatalog(ctx: RequestContext): void {
  const term = (ctx.query.get("q") ?? "").trim();
  if (term.length < MIN_SEARCH_LENGTH) {
    throw new HttpError(400, `Search term must have at least ${MIN_SEARCH_LENGTH} characters`);
  }
  sendJson(ctx.res, 200, { term, results: searchProducts(term) });
}

export async function quickBuy(ctx: RequestContext): Promise<void> {
  const auth = requireUser(ctx.req);
  const body = await readJsonBody(ctx.req);
  const product = requireProduct(requireString(body.productId, "productId"));
  const quantity = requireInt(body.quantity, "quantity", 1, 5);
  const unitPriceCents = requireInt(body.priceCents, "priceCents", 0, 10_000_000);
  const line = { productId: product.id, name: product.name, unitPriceCents, quantity };
  const order = await createOrder(auth.userId, [line]);
  const payment = settleOrder(order);
  sendJson(ctx.res, 201, { orderId: order.id, number: order.number, status: payment.status });
}
