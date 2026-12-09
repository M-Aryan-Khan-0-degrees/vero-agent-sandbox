// Route table: maps every endpoint to its handler.
import { cancelOrderAdmin, exportOrders, listOrdersAdmin } from "./handlers/adminHandlers";
import { loginHandler, me, register } from "./handlers/authHandlers";
import { getProduct, listCatalog } from "./handlers/catalogHandlers";
import { checkoutHandler, getOrder, listMyOrders } from "./handlers/orderHandlers";
import { lowStockReport, salesReport, topProductsReport } from "./handlers/reportHandlers";
import { quickBuy, searchCatalog } from "./handlers/storefrontHandlers";
import type { Router } from "./router";
import { sendJson } from "./utils/http";

export function registerRoutes(router: Router): void {
  router.add("GET", "/health", (ctx) => sendJson(ctx.res, 200, { status: "ok" }));

  router.add("POST", "/auth/register", register);
  router.add("POST", "/auth/login", loginHandler);
  router.add("GET", "/auth/me", me);

  router.add("GET", "/products", listCatalog);
  router.add("GET", "/products/search", searchCatalog);
  router.add("GET", "/products/:id", getProduct);

  router.add("POST", "/checkout", checkoutHandler);
  router.add("POST", "/quick-buy", quickBuy);
  router.add("GET", "/orders", listMyOrders);
  router.add("GET", "/orders/:id", getOrder);

  router.add("GET", "/admin/orders", listOrdersAdmin);
  router.add("GET", "/admin/orders/export", exportOrders);
  router.add("POST", "/admin/orders/:id/cancel", cancelOrderAdmin);

  router.add("GET", "/reports/sales", salesReport);
  router.add("GET", "/reports/top-products", topProductsReport);
  router.add("GET", "/reports/low-stock", lowStockReport);
}
