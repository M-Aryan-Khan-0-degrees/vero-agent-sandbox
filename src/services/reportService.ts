// Reports for the admin area: sales totals, best sellers and stock warnings.
import type { Order, Product } from "../models/types";
import { sumCents } from "../utils/money";
import { lowStockProducts } from "./catalogService";
import { listAllOrders } from "./orderService";

export interface SalesSummary {
  orderCount: number;
  grossCents: number;
  taxCents: number;
  averageOrderCents: number;
}

export interface TopProduct {
  productId: string;
  name: string;
  unitsSold: number;
}

function paidOrders(): Order[] {
  return listAllOrders().filter((order) => order.status === "paid" || order.status === "shipped");
}

export function salesSummary(): SalesSummary {
  const orders = paidOrders();
  const grossCents = sumCents(orders.map((order) => order.totalCents));
  return {
    orderCount: orders.length,
    grossCents,
    taxCents: sumCents(orders.map((order) => order.taxCents)),
    averageOrderCents: orders.length === 0 ? 0 : Math.round(grossCents / orders.length),
  };
}

export function topProducts(limit = 5): TopProduct[] {
  const totals = new Map<string, TopProduct>();
  for (const order of paidOrders()) {
    for (const line of order.lines) {
      const entry = totals.get(line.productId) ?? { productId: line.productId, name: line.name, unitsSold: 0 };
      entry.unitsSold += line.quantity;
      totals.set(line.productId, entry);
    }
  }
  return Array.from(totals.values())
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, limit);
}

export function stockWarnings(): Product[] {
  return lowStockProducts().sort((a, b) => a.stock - b.stock);
}
