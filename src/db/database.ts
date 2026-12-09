// In-memory data layer: typed tables, async counters and the demo seed data.
import { randomUUID } from "node:crypto";
import { hashPassword } from "../auth/credentials";
import type { Order, Payment, Product, User } from "../models/types";

export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().slice(0, 8)}`;
}

export class Table<T extends { id: string }> {
  private readonly rows = new Map<string, T>();

  insert(row: T): T {
    this.rows.set(row.id, row);
    return row;
  }

  get(id: string): T | undefined {
    return this.rows.get(id);
  }

  update(id: string, patch: Partial<T>): T | undefined {
    const current = this.rows.get(id);
    if (!current) {
      return undefined;
    }
    const next: T = { ...current, ...patch };
    this.rows.set(id, next);
    return next;
  }

  all(): T[] {
    return Array.from(this.rows.values());
  }

  find(predicate: (row: T) => boolean): T[] {
    return this.all().filter(predicate);
  }
}

export const db = {
  users: new Table<User>(),
  products: new Table<Product>(),
  orders: new Table<Order>(),
  payments: new Table<Payment>(),
};

// Counters live in their own store and every access is a round trip, like a real database.
const counters = new Map<string, number>();

function roundTrip(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 1));
}

export async function readCounter(name: string): Promise<number> {
  await roundTrip();
  return counters.get(name) ?? 0;
}

export async function writeCounter(name: string, value: number): Promise<void> {
  await roundTrip();
  counters.set(name, value);
}

const DEMO_PRODUCTS: Array<[string, string, string, number, number]> = [
  ["MUG-001", "Enamel mug", "Camp style enamel mug, 350 ml", 1200, 40],
  ["TEA-014", "Green tea tin", "100 g loose leaf green tea", 950, 25],
  ["NTB-210", "Dotted notebook", "A5 notebook, 120 pages", 780, 60],
  ["PEN-045", "Fountain pen", "Steel nib fountain pen", 3400, 12],
  ["BAG-300", "Canvas tote", "Heavy cotton tote bag", 1800, 30],
  ["LMP-120", "Desk lamp", "LED desk lamp with dimmer", 5900, 8],
  ["CUP-777", "Travel cup", "Insulated travel cup, 400 ml", 2200, 4],
  ["SKT-009", "Sketchbook", "A4 sketchbook, 80 sheets", 1450, 18],
];

export function seedDatabase(): void {
  const now = new Date().toISOString();
  const passwordHash = hashPassword("demo-password");
  db.users.insert({ id: newId("usr"), email: "admin@shop.test", name: "Shop Admin", role: "admin", passwordHash, createdAt: now });
  db.users.insert({ id: newId("usr"), email: "ada@shop.test", name: "Ada Customer", role: "customer", passwordHash, createdAt: now });
  for (const [sku, name, description, priceCents, stock] of DEMO_PRODUCTS) {
    db.products.insert({ id: newId("prd"), sku, name, description, priceCents, stock, active: true });
  }
}
