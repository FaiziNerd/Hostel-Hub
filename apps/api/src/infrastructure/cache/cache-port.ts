import { createHash } from "node:crypto";
import { Redis } from "ioredis";
import { env } from "../../config/env.js";
import type { HostelSearchQuery, NearbyQuery } from "@hostel-hub/shared";
import { logger } from "../logger.js";

export interface CachePort {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  /** Delete every key starting with the given prefix (used for per-city invalidation). */
  delPrefix(prefix: string): Promise<void>;
  /** Delete keys matching a Redis glob (e.g. `hostels:city:lahore:*`). */
  delByPattern(pattern: string): Promise<void>;
}

export class NoopCache implements CachePort {
  async get(_key: string): Promise<string | null> {
    return null;
  }
  async set(_key: string, _value: string, _ttlSeconds: number): Promise<void> {}
  async del(_key: string): Promise<void> {}
  async delPrefix(_prefix: string): Promise<void> {}
  async delByPattern(_pattern: string): Promise<void> {}
}

export class RedisCache implements CachePort {
  private readonly client: Redis;
  private readonly connected: Promise<boolean>;

  constructor(url: string) {
    this.client = new Redis(url, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
    });
    this.client.on("error", (err) => logger.warn({ err }, "redis cache error"));
    this.connected = new Promise((resolve) => {
      if (this.client.status === "ready") {
        resolve(true);
        return;
      }
      const finish = (ok: boolean) => {
        clearTimeout(timer);
        this.client.off("ready", onReady);
        this.client.off("end", onEnd);
        resolve(ok);
      };
      const onReady = () => finish(true);
      const onEnd = () => finish(false);
      const timer = setTimeout(() => finish(false), 2000);
      this.client.once("ready", onReady);
      this.client.once("end", onEnd);
    });
  }

  private async ready(): Promise<boolean> {
    try {
      if (this.client.status === "ready") return true;
      if (this.client.status === "wait") await this.client.connect();
      return await this.connected;
    } catch {
      return false;
    }
  }

  async get(key: string): Promise<string | null> {
    try {
      if (!(await this.ready())) return null;
      return await this.client.get(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    try {
      if (!(await this.ready())) return;
      await this.client.set(key, value, "EX", ttlSeconds);
    } catch {
      /* cache is best-effort */
    }
  }

  async del(key: string): Promise<void> {
    try {
      if (!(await this.ready())) return;
      await this.client.del(key);
    } catch {
      /* cache is best-effort */
    }
  }

  async delPrefix(prefix: string): Promise<void> {
    await this.delByPattern(`${prefix}*`);
  }

  async delByPattern(pattern: string): Promise<void> {
    try {
      if (!(await this.ready())) return;
      let cursor = "0";
      do {
        const [nextCursor, keys] = await this.client.scan(cursor, "MATCH", pattern, "COUNT", 100);
        cursor = nextCursor;
        if (keys.length) await this.client.del(...keys);
      } while (cursor !== "0");
    } catch {
      /* cache is best-effort */
    }
  }

  disconnect() {
    this.client.disconnect();
  }
}

let cache: CachePort | null = null;

/** Falls back to NoopCache when REDIS_URL is unset, so local/CI keep working with Docker-free defaults. */
export function getCache(): CachePort {
  if (!cache) {
    cache = env.REDIS_URL ? new RedisCache(env.REDIS_URL) : new NoopCache();
  }
  return cache;
}

export const CACHE_TTL = env.CACHE_TTL_SECONDS;

export async function withCache<T>(
  key: string,
  producer: () => Promise<T>,
  ttlSeconds = CACHE_TTL,
): Promise<T> {
  if (ttlSeconds <= 0) return producer();
  const c = getCache();
  const cached = await c.get(key);
  if (cached != null) {
    try {
      return JSON.parse(cached) as T;
    } catch {
      /* fall through to producer */
    }
  }
  const value = await producer();
  await c.set(key, JSON.stringify(value), ttlSeconds);
  return value;
}

function hashOf(input: unknown): string {
  return createHash("sha1").update(JSON.stringify(input)).digest("hex").slice(0, 16);
}

/** City-scoped search keys — `nearby:city:{cityId}` style prefixes for clean per-city invalidation. */
export function hostelsNearbyKey(query: NearbyQuery): string {
  const scope = query.cityId
    ? `city:${query.cityId}`
    : `gps:${query.lat.toFixed(3)}:${query.lng.toFixed(3)}`;
  return `hostels:${scope}:nearby:${hashOf(query)}`;
}

export function hostelsSearchKey(query: HostelSearchQuery): string {
  const scope = query.cityId
    ? `city:${query.cityId}`
    : query.citySlug
      ? `cities:${query.citySlug.toLowerCase()}`
      : "all";
  return `hostels:${scope}:search:${hashOf(query)}`;
}

/** Drop every cached public hostel payload for a city after mutations. */
export function invalidateCity(cityId: number): Promise<void> {
  const cache = getCache();
  return Promise.all([
    cache.delPrefix(`hostels:city:${cityId}:`),
    cache.delPrefix("hostels:cities:"),
    cache.delPrefix("hostels:gps:"),
    cache.delPrefix("hostels:all:"),
  ]).then(() => undefined);
}

export function locationsListKey(kind: string, suffix: string): string {
  return `locations:list:${kind}:${suffix}`;
}

export function locationsSlugKey(slug: string, kind: string): string {
  return `locations:${slug}:${kind}`;
}

export function invalidateLocations(slug?: string): Promise<void> {
  return getCache().delPrefix(slug ? `locations:${slug}:` : "locations:");
}
