// Domain types shared by the services and handlers (users, products, orders, payments).

export type Role = "customer" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  passwordHash: string;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string;
  priceCents: number;
  stock: number;
  active: boolean;
}

export interface OrderLine {
  productId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
}

export type OrderStatus = "pending" | "paid" | "shipped" | "cancelled";

export interface Order {
  id: string;
  number: number;
  userId: string;
  lines: OrderLine[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  status: OrderStatus;
  paymentId: string | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  orderId: string;
  amountCents: number;
  status: "authorized" | "declined";
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
}
