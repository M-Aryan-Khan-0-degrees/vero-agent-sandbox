// Catalog endpoints: list and show products.
import type { RequestContext } from "../router";
import { listProducts, requireProduct } from "../services/catalogService";
import { sendJson } from "../utils/http";

export function listCatalog(ctx: RequestContext): void {
  sendJson(ctx.res, 200, { products: listProducts() });
}

export function getProduct(ctx: RequestContext): void {
  sendJson(ctx.res, 200, { product: requireProduct(ctx.params.id) });
}
