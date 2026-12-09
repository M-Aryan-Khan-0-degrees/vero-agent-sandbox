// Checkout: prices an order from the catalog, charges it and updates stock.
import type { CartItem, Order, OrderLine, Payment } from "../models/types";
import { HttpError } from "../utils/http";
import { assertInStock, requireProduct, reserveStock } from "./catalogService";
import { createOrder, findOrder, markOrder } from "./orderService";
import { charge } from "./paymentService";

export interface CheckoutResult {
  order: Order;
  payment: Payment;
}

function toOrderLine(item: CartItem): OrderLine {
  const product = requireProduct(item.productId);
  return { productId: product.id, name: product.name, unitPriceCents: product.priceCents, quantity: item.quantity };
}

export function settleOrder(order: Order): Payment {
  assertInStock(order.lines);
  const payment = charge(order);
  if (payment.status === "declined") {
    markOrder(order.id, "cancelled", payment.id);
    return payment;
  }
  for (const line of order.lines) {
    reserveStock(line.productId, line.quantity);
  }
  markOrder(order.id, "paid", payment.id);
  return payment;
}

export async function checkout(userId: string, items: CartItem[]): Promise<CheckoutResult> {
  if (items.length === 0) {
    throw new HttpError(400, "Cart is empty");
  }
  const lines = items.map(toOrderLine);
  assertInStock(lines);
  const order = await createOrder(userId, lines);
  const payment = settleOrder(order);
  return { order: findOrder(order.id) ?? order, payment };
}
