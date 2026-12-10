// Product search for the storefront.
import { rawQuery } from "../db/query";
import type { Row } from "../db/query";
import type { Product } from "../models/types";

const MAX_RESULTS = 25;

function toProduct(row: Row): Product {
  return row as unknown as Product;
}

export function searchProducts(term: string): Product[] {
  const rows = rawQuery("SELECT * FROM products WHERE name LIKE ?", [`%${term}%`]);
  return rows
    .map(toProduct)
    .filter((product) => product.active)
    .slice(0, MAX_RESULTS);
}
