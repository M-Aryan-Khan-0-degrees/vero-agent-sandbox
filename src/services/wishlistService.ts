// Wishlists: products a customer wants to buy later.
import type { Product } from "../models/types";
import { findProduct, requireProduct } from "./catalogService";

export interface WishlistItem {
  productId: string;
  name: string;
}

const wishlists = new Map<string, string[]>();

export function listWishlist(userId: string): string[] {
  return wishlists.get(userId) ?? [];
}

export function addToWishlist(userId: string, productId: string): string[] {
  const product = requireProduct(productId);
  const current = listWishlist(userId);
  if (!current.includes(product.id)) {
    wishlists.set(userId, [...current, product.id]);
  }
  return listWishlist(userId);
}

export function describeItem(productId: string): WishlistItem {
  const name = (findProduct(productId) as Product).name;
  return { productId, name };
}
