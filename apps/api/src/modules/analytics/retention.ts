export const DEFAULT_ANALYTICS_RETENTION_DAYS = 90;
const DAY_MS = 86_400_000;

export function analyticsCutoff(retentionDays: number, now = new Date()): Date {
  if (!Number.isInteger(retentionDays) || retentionDays < 1) {
    throw new Error("retentionDays must be a positive integer");
  }
  return new Date(now.getTime() - retentionDays * DAY_MS);
}
