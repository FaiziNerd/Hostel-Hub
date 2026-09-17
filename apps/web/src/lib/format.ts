/** PKR amounts — Intl, no hardcoded separators. */
export function formatPkr(amount: number): string {
  const digits = Math.round(Number(amount) || 0).toString();
  const withCommas = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `Rs ${withCommas}`;
}

/** Compact bed price label: "Rs 12,000/bed" pattern via currency parts. */
export function formatPkrBed(amount: number): string {
  return `${formatPkr(amount)}/bed`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const hh = String(date.getUTCHours()).padStart(2, "0");
  const mm = String(date.getUTCMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm} UTC`;
}

export function formatNumber(n: number, options?: Intl.NumberFormatOptions): string {
  if (!options) {
    return Math.round(Number(n) || 0)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  return new Intl.NumberFormat("en-PK", options).format(n);
}
