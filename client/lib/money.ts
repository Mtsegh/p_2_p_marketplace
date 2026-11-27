/**
 * Money is always stored and sent as an integer number of minor units (cents,
 * kobo) with an explicit ISO 4217 currency. Users type major units, so every
 * conversion happens at the form boundary and is rounded exactly once.
 */
export type Currency = "USD" | "NGN";

export const CURRENCIES: Array<{ value: Currency; label: string }> = [
  { value: "USD", label: "USD ($)" },
  { value: "NGN", label: "NGN (₦)" },
];

export function isCurrency(value: string): value is Currency {
  return value === "USD" || value === "NGN";
}

/** Converts a user-entered major-unit string to integer minor units. */
export function toMinorUnits(value: string): number {
  return Math.round(Number(value) * 100);
}

/** Converts stored minor units back to major units for an input field. */
export function fromMinorUnits(cents: number): string {
  return (cents / 100).toFixed(2);
}

/** Formats stored minor units with the currency returned by the API. */
export function formatMoney(cents: number, currency: Currency = "USD"): string {
  return new Intl.NumberFormat(currency === "NGN" ? "en-NG" : "en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/** True for a non-empty, finite, non-negative major-unit amount. */
export function isValidAmount(value: string): boolean {
  if (value.trim() === "") return true;
  const amount = Number(value);

  return Number.isFinite(amount) && amount >= 0;
}
