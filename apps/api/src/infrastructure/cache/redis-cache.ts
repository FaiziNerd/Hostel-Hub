import { Redis } from "ioredis";
import type { CachePort } from "./cache-port.js";
import { logger } from "../logger.js";

export class RedisCache implements CachePort {
  private readonly client: Redis;

  constructor(url: string) {
    this.client = new Redis(url, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
      retryStrategy(times) {
        return Math.min(times * 200, 5000);
      },
    });

    this.client.on("error", (err) => {
      logger.warn(`[RedisCache] Connection error: ${err.message}`);
    });
  }

  async get(key: string): Promise<string | null> {
    try {
      return await this.client.get(key);
    } catch (err) {
      logger.warn(`[RedisCache] get failed for key "${key}": ${(err as Error).message}`);
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds: number): Promise<void> {
    try {
      if (ttlSeconds > 0) {
        await this.client.set(key, value, "EX", ttlSeconds);
      } else {
        await this.client.set(key, value);
      }
    } catch (err) {
      logger.warn(`[RedisCache] set failed for key "${key}": ${(err as Error).message}`);
    }
  }

  async del(key: string): Promise<void> {
    try {
      await this.client.del(key);
    } catch (err) {
      logger.warn(`[RedisCache] del failed for key "${key}": ${(err as Error).message}`);
    }
  }

  async delPrefix(prefix: string): Promise<void> {
    await this.delByPattern(`${prefix}*`);
  }

  async delByPattern(pattern: string): Promise<void> {
    try {
      const stream = this.client.scanStream({ match: pattern, count: 100 });
      const keysToDelete: string[] = [];
      for await (const chunk of stream) {
        keysToDelete.push(...(chunk as string[]));
      }
      if (keysToDelete.length > 0) {
        await this.client.del(...keysToDelete);
      }
    } catch (err) {
      logger.warn(`[RedisCache] delByPattern failed for pattern "${pattern}": ${(err as Error).message}`);
    }
  }

  async disconnect(): Promise<void> {
    try {
      await this.client.quit();
    } catch {
      this.client.disconnect();
    }
  }
}
