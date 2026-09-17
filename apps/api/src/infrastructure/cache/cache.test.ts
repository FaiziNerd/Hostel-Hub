import { describe, expect, it, vi } from "vitest";

vi.mock("../../config/env.js", () => ({
  env: {
    CACHE_DRIVER: "noop",
    REDIS_URL: undefined,
  },
}));

import {
  CacheKeys,
  getOrSet,
  hashParams,
  normalizeCityScope,
} from "./cache-keys.js";
import { NoopCache } from "./cache-port.js";
import { RedisCache } from "./redis-cache.js";

describe("CacheKeys city-scoping and parameter hashing", () => {
  it("same query with different cities produces different cache keys", () => {
    const params = { page: 1, limit: 20, sort: "rating", gender: "male" };
    const keyIslamabad = CacheKeys.hostelsSearch("islamabad", params);
    const keyLahore = CacheKeys.hostelsSearch("lahore", params);
    const keyKarachi = CacheKeys.hostelsSearch("karachi", params);

    expect(keyIslamabad).not.toBe(keyLahore);
    expect(keyIslamabad).not.toBe(keyKarachi);
    expect(keyLahore).not.toBe(keyKarachi);

    expect(keyIslamabad).toContain("hostels:city:islamabad:search:");
    expect(keyLahore).toContain("hostels:city:lahore:search:");
    expect(keyKarachi).toContain("hostels:city:karachi:search:");
  });

  it("same city with materially different queries produces different cache keys", () => {
    const queryA = { page: 1, limit: 20, gender: "male" };
    const queryB = { page: 1, limit: 20, gender: "female" };
    const queryC = { page: 2, limit: 20, gender: "male" };

    const keyA = CacheKeys.hostelsSearch("lahore", queryA);
    const keyB = CacheKeys.hostelsSearch("lahore", queryB);
    const keyC = CacheKeys.hostelsSearch("lahore", queryC);

    expect(keyA).not.toBe(keyB);
    expect(keyA).not.toBe(keyC);
    expect(keyB).not.toBe(keyC);
  });

  it("twin-city queries maintain dedicated scope and normalize order", () => {
    const params = { sort: "rating" };
    const keyIsbRwp = CacheKeys.hostelsSearch("islamabad,rawalpindi", params);
    const keyRwpIsb = CacheKeys.hostelsSearch("rawalpindi,islamabad", params);
    const keyIsbOnly = CacheKeys.hostelsSearch("islamabad", params);
    const keyRwpOnly = CacheKeys.hostelsSearch("rawalpindi", params);

    // Order normalization
    expect(keyIsbRwp).toBe(keyRwpIsb);
    expect(keyIsbRwp).toContain("hostels:city:islamabad,rawalpindi:search:");

    // Isolation from single cities
    expect(keyIsbRwp).not.toBe(keyIsbOnly);
    expect(keyIsbRwp).not.toBe(keyRwpOnly);
  });

  it("hashParams generates consistent hashes regardless of key insertion order", () => {
    const hash1 = hashParams({ a: "1", b: "2", c: "3" });
    const hash2 = hashParams({ c: "3", a: "1", b: "2" });
    expect(hash1).toBe(hash2);
  });

  it("normalizeCityScope trims, lowercases, and sorts comma-separated cities", () => {
    expect(normalizeCityScope("  Rawalpindi , Islamabad ")).toBe("islamabad,rawalpindi");
    expect(normalizeCityScope("Lahore")).toBe("lahore");
  });
});

describe("getOrSet fetch-through helper", () => {
  it("calls fetcher on cache miss, caches result, and returns cached on subsequent call", async () => {
    const memoryStore = new Map<string, string>();
    const mockCache = {
      async get(key: string) {
        return memoryStore.get(key) ?? null;
      },
      async set(key: string, value: string) {
        memoryStore.set(key, value);
      },
      async del(key: string) {
        memoryStore.delete(key);
      },
      async delPrefix(prefix: string) {
        for (const k of [...memoryStore.keys()]) {
          if (k.startsWith(prefix)) memoryStore.delete(k);
        }
      },
      async delByPattern(pattern: string) {
        const prefix = pattern.replace("*", "");
        for (const k of memoryStore.keys()) {
          if (k.startsWith(prefix)) memoryStore.delete(k);
        }
      },
    };

    const fetcher = vi.fn().mockResolvedValue({ status: "success", count: 42 });

    // First call: cache miss
    const res1 = await getOrSet(mockCache, "test:key", 60, fetcher);
    expect(res1).toEqual({ status: "success", count: 42 });
    expect(fetcher).toHaveBeenCalledTimes(1);

    // Second call: cache hit
    const res2 = await getOrSet(mockCache, "test:key", 60, fetcher);
    expect(res2).toEqual({ status: "success", count: 42 });
    expect(fetcher).toHaveBeenCalledTimes(1); // Not called again!

    // Invalidation
    await mockCache.del("test:key");
    const res3 = await getOrSet(mockCache, "test:key", 60, fetcher);
    expect(res3).toEqual({ status: "success", count: 42 });
    expect(fetcher).toHaveBeenCalledTimes(2); // Called again after deletion
  });
});

describe("NoopCache", () => {
  it("implements CachePort and always returns null without throwing", async () => {
    const noop = new NoopCache();
    expect(await noop.get("any-key")).toBeNull();
    await expect(noop.set("any-key", "value", 100)).resolves.toBeUndefined();
    await expect(noop.del("any-key")).resolves.toBeUndefined();
    await expect(noop.delByPattern("any-*")).resolves.toBeUndefined();
  });
});

describe("RedisCache degradation & resilience", () => {
  it("fails gracefully without unhandled exceptions when pointing to unreachable port", async () => {
    // Unreachable local port
    const unreachableRedis = new RedisCache("redis://127.0.0.1:54321");

    // Operations should fail open (get returns null, set/del do not throw)
    const val = await unreachableRedis.get("test:unreachable");
    expect(val).toBeNull();

    await expect(unreachableRedis.set("test:unreachable", "data", 10)).resolves.toBeUndefined();
    await expect(unreachableRedis.del("test:unreachable")).resolves.toBeUndefined();
    await expect(unreachableRedis.delByPattern("test:*")).resolves.toBeUndefined();

    await unreachableRedis.disconnect();
  });
});
