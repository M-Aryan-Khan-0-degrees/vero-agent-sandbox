// Payments stub: authorizes every charge below the limit, declines the rest.
import { db, newId } from "../db/database";
import { logger } from "../logger";
import type { Order, Payment } from "../models/types";

const MAX_CHARGE_CENTS = 500_000;

export function charge(order: Order): Payment {
  const declined = order.totalCents > MAX_CHARGE_CENTS;
  const payment: Payment = {
    id: newId("pay"),
    orderId: order.id,
    amountCents: order.totalCents,
    status: declined ? "declined" : "authorized",
    createdAt: new Date().toISOString(),
  };
  logger.info("payment processed", { paymentId: payment.id, orderId: order.id, status: payment.status });
  return db.payments.insert(payment);
}

export function paymentsForOrder(orderId: string): Payment[] {
  return db.payments.find((payment) => payment.orderId === orderId);
}
