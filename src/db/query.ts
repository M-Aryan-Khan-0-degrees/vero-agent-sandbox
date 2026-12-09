// Tiny SQL-like reader over the in-memory tables; use "?" placeholders for outside values.
// Supported: SELECT * FROM <table> [WHERE <col|'literal'> =|LIKE '<value>' [OR ...]] [ORDER BY <col>]
// Use "?" placeholders with the params argument for any value that comes from outside.
import { db } from "./database";

export type Row = Record<string, unknown>;

const SELECT_PATTERN = /^SELECT \* FROM (\w+)(?: WHERE (.+?))?(?: ORDER BY (\w+))?$/i;
const CONDITION_PATTERN = /^('(?:[^']|'')*'|\w+)\s*(=|LIKE)\s*'((?:[^']|'')*)'$/i;

function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function unquote(text: string): string {
  return text.replace(/''/g, "'");
}

function bindParams(sql: string, params: string[]): string {
  let index = 0;
  return sql.replace(/\?/g, () => quote(params[index++] ?? ""));
}

function tableRows(name: string): Row[] {
  const tables: Record<string, { all(): object[] }> = {
    users: db.users,
    products: db.products,
    orders: db.orders,
    payments: db.payments,
  };
  const table = tables[name.toLowerCase()];
  if (!table) {
    throw new Error(`Unknown table: ${name}`);
  }
  return table.all() as Row[];
}

function likeMatch(value: string, pattern: string): boolean {
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*");
  return new RegExp(`^${escaped}$`, "i").test(value);
}

function matchesCondition(row: Row, condition: string): boolean {
  const parsed = CONDITION_PATTERN.exec(condition.trim());
  if (!parsed) {
    throw new Error(`Unsupported condition: ${condition}`);
  }
  const [, left, operator, right] = parsed;
  const leftValue = left.startsWith("'") ? unquote(left.slice(1, -1)) : String(row[left] ?? "");
  const rightValue = unquote(right);
  return operator.toUpperCase() === "=" ? leftValue === rightValue : likeMatch(leftValue, rightValue);
}

function sortRows(rows: Row[], column: string): Row[] {
  return [...rows].sort((a, b) => String(a[column] ?? "").localeCompare(String(b[column] ?? "")));
}

export function rawQuery(sql: string, params: string[] = []): Row[] {
  const text = bindParams(sql, params).trim();
  const parsed = SELECT_PATTERN.exec(text);
  if (!parsed) {
    throw new Error(`Unsupported query: ${text}`);
  }
  const [, table, where, orderBy] = parsed;
  let rows = tableRows(table);
  if (where) {
    const conditions = where.split(/\s+OR\s+/i);
    rows = rows.filter((row) => conditions.some((condition) => matchesCondition(row, condition)));
  }
  return orderBy ? sortRows(rows, orderBy) : rows;
}
