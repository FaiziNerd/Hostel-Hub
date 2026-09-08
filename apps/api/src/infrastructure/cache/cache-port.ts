import { env } from "../../config/env.js";
import { RedisCache } from "./redis-cache.js";

export interface CachePort {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds: number): Promise<void>;
  del(key: string): Promise<void>;
  delByPattern(pattern: string): Promise<void>;
}

export class NoopCache implements CachePort {
  async get(_key: string): Promise<string | null> {
    return null;
  }
  async set(_key: string, _value: string, _ttlSeconds: number): Promise<void> {}
  async del(_key: string): Promise<void> {}
  async delByPattern(_pattern: string): Promise<void> {}
}

export function createCache(): CachePort {
  if (env.CACHE_DRIVER === "redis" && env.REDIS_URL) {
    return new RedisCache(env.REDIS_URL);
  }
  return new NoopCache();
}

export const cache: CachePort = createCache();
