// Catalog service: product lookups, creation and stock handling.
import { config } from "../config";
import { db, newId } from "../db/database";
import type { OrderLine, Product } from "../models/types";
import { HttpError } from "../utils/http";

export interface NewProduct {
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
}

export function listProducts(): Product[] {
  return db.products.find((product) => product.active);
}

export function findProduct(id: string): Product | undefined {
  return db.products.get(id);
}

export function requireProduct(id: string): Product {
  const product = findProduct(id);
  if (!product || !product.active) {
    throw new HttpError(404, "Product not found");
  }
  return product;
}

export function createProduct(input: NewProduct): Product {
  return db.products.insert({ id: newId("prd"), active: true, ...input });
}

export function assertInStock(lines: OrderLine[]): void {
  for (const line of lines) {
    const product = requireProduct(line.productId);
    if (product.stock < line.quantity) {
      throw new HttpError(409, `Not enough stock for ${product.name}`);
    }
  }
}

export function reserveStock(productId: string, quantity: number): void {
  const product = requireProduct(productId);
  db.products.update(productId, { stock: product.stock - quantity });
}

export function lowStockProducts(threshold: number = config.lowStockThreshold): Product[] {
  return db.products.find((product) => product.active && product.stock <= threshold);
}
