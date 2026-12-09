// Paging helper for list endpoints. Pages are numbered from 1.
import { config } from "../config";

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export function clampPageSize(requested: number): number {
  return Math.min(Math.max(requested, 1), config.maxPageSize);
}

export function paginate<T>(items: T[], page: number, pageSize: number): Page<T> {
  const size = clampPageSize(pageSize);
  const start = (page - 1) * size;
  const slice = items.slice(start, start + size + 1);
  return { items: slice, page, pageSize: size, total: items.length };
}
