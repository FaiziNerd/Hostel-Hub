import crypto from "node:crypto";
import type { CachePort } from "./cache-port.js";

/**
 * Normalizes city slugs for cache keys.
 * Comma-separated twin-cities (e.g. "rawalpindi,islamabad") are trimmed, lowercased,
 * and sorted alphabetically ("islamabad,rawalpindi") to ensure consistent compound keys.
 */
export function normalizeCityScope(scope: string): string {
  return scope
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .sort()
    .join(",");
}

/**
 * Deterministically creates a compact hash/query string for query parameters
 * so that key order differences do not cause cache misses.
 */
export function hashParams(params: Record<string, unknown>): string {
  const sortedKeys = Object.keys(params).sort();
  const segments: string[] = [];
  for (const k of sortedKeys) {
    const val = params[k];
    if (val !== undefined && val !== null && val !== "") {
      segments.push(`${k}=${String(val)}`);
    }
  }
  const raw = segments.join("&");
  if (raw.length <= 64) {
    return raw || "default";
  }
  return crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
}

export const CacheKeys = {
  citiesList: (filter: string) => `locations:cities:${filter}`,
  cityDetail: (citySlug: string) => `locations:city:${citySlug.toLowerCase().trim()}:detail`,
  cityUniversities: (citySlug: string) => `locations:city:${citySlug.toLowerCase().trim()}:universities`,
  cityAreas: (citySlug: string) => `locations:city:${citySlug.toLowerCase().trim()}:areas`,
  amenities: () => "locations:amenities",
  hostelDetail: (id: number) => `hostels:detail:${id}`,
  hostelsSearch: (cityScope: string, params: Record<string, unknown>) =>
    `hostels:city:${normalizeCityScope(cityScope)}:search:${hashParams(params)}`,
  cityHostelsPattern: (cityScope: string) =>
    `hostels:city:${normalizeCityScope(cityScope)}:*`,
  allLocationsPattern: () => "locations:*",
};

/**
 * Fetch-through cache helper: returns cached parsed JSON, or invokes fetcher, caches result, and returns.
 */
export async function getOrSet<T>(
  cache: CachePort,
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
): Promise<T> {
  const cached = await cache.get(key);
  if (cached !== null) {
    try {
      return JSON.parse(cached) as T;
    } catch {
      // Corrupt payload; proceed to fetcher
    }
  }

  const result = await fetcher();
  try {
    await cache.set(key, JSON.stringify(result), ttlSeconds);
  } catch {
    // Non-fatal cache set failure
  }
  return result;
}
