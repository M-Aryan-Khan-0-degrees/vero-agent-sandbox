// Sequential counters used for human readable order numbers.
import { readCounter, writeCounter } from "../db/database";

const ORDER_COUNTER = "order-number";

export async function nextOrderNumber(): Promise<number> {
  const current = await readCounter(ORDER_COUNTER);
  const next = current + 1;
  await writeCounter(ORDER_COUNTER, next);
  return next;
}

export async function lastOrderNumber(): Promise<number> {
  return readCounter(ORDER_COUNTER);
}
