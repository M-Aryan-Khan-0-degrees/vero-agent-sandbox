// Orders: creation, lookups and status changes.
import { config } from "../config";
import { db, newId } from "../db/database";
import type { Order, OrderLine, OrderStatus } from "../models/types";
import { percentOf, sumCents } from "../utils/money";
import { nextOrderNumber } from "./counterService";

function lineTotal(line: OrderLine): number {
  return line.unitPriceCents * line.quantity;
}

export async function createOrder(userId: string, lines: OrderLine[]): Promise<Order> {
  const subtotalCents = sumCents(lines.map(lineTotal));
  const taxCents = percentOf(subtotalCents, config.taxPercent);
  const order: Order = {
    id: newId("ord"),
    number: await nextOrderNumber(),
    userId,
    lines,
    subtotalCents,
    taxCents,
    totalCents: subtotalCents + taxCents,
    status: "pending",
    paymentId: null,
    createdAt: new Date().toISOString(),
  };
  return db.orders.insert(order);
}

export function findOrder(id: string): Order | undefined {
  return db.orders.get(id);
}

export function listOrdersForUser(userId: string): Order[] {
  return db.orders.find((order) => order.userId === userId);
}

export function listAllOrders(): Order[] {
  return db.orders.all();
}

export function markOrder(id: string, status: OrderStatus, paymentId: string | null): Order | undefined {
  return db.orders.update(id, { status, paymentId });
}
