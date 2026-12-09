// Money helpers. Every amount in the service is an integer number of cents.
import { config } from "../config";

const CENTS_PER_UNIT = 100;

/** Formats an amount of cents as "USD 12.30". */
export function formatCents(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / CENTS_PER_UNIT);
  const fraction = String(abs % CENTS_PER_UNIT).padStart(2, "0");
  return `${sign}${config.currency} ${whole}.${fraction}`;
}

/** Returns the given percentage of an amount, rounded to the nearest cent. */
export function percentOf(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}

export function sumCents(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
