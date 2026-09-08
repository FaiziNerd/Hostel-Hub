/** PKR amounts — Intl, no hardcoded separators. */
export function formatPkr(amount: number): string {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Compact bed price label: "Rs 12,000/bed" pattern via currency parts. */
export function formatPkrBed(amount: number): string {
  return `${formatPkr(amount)}/bed`;
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function formatNumber(n: number, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat("en-PK", options).format(n);
}
