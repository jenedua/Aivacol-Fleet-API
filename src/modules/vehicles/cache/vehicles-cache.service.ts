import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash } from 'crypto';
import Redis from 'ioredis';
import { redisConfig } from '../../../config/redis.config';

const VEHICLES_KEYS_SET = 'vehicles:keys';

@Injectable()
export class VehiclesCacheService implements OnModuleDestroy {
  private readonly logger = new Logger(VehiclesCacheService.name);
  private readonly redis: Redis;
  private readonly ttl: number;

  constructor(configService: ConfigService) {
    const config = redisConfig(configService);
    this.ttl = config.vehiclesCacheTtl;
    this.redis = new Redis({
      host: config.host,
      port: config.port,
      lazyConnect: true,
      enableOfflineQueue: false,
      maxRetriesPerRequest: 1,
      retryStrategy: () => null,
    });
  }

  async onModuleDestroy(): Promise<void> {
    this.redis.disconnect();
  }

  createListKey(query: object): string {
    const record = query as Record<string, unknown>;
    const normalized = Object.keys(record)
      .sort()
      .reduce<Record<string, unknown>>((acc, key) => {
        acc[key] = record[key];
        return acc;
      }, {});
    const hash = createHash('sha1').update(JSON.stringify(normalized)).digest('hex');
    return `vehicles:list:${hash}`;
  }

  createItemKey(id: string): string {
    return `vehicles:item:${id}`;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key);
      return value ? (JSON.parse(value) as T) : null;
    } catch (error) {
      this.logger.warn(`Redis get failed for ${key}: ${this.toErrorMessage(error)}`);
      return null;
    }
  }

  async set(key: string, value: unknown): Promise<void> {
    try {
      await this.redis.set(key, JSON.stringify(value), 'EX', this.ttl);
      await this.redis.sadd(VEHICLES_KEYS_SET, key);
    } catch (error) {
      this.logger.warn(`Redis set failed for ${key}: ${this.toErrorMessage(error)}`);
    }
  }

  async invalidateVehiclesCache(): Promise<void> {
    try {
      const keys = await this.redis.smembers(VEHICLES_KEYS_SET);

      if (keys.length > 0) {
        await this.redis.del(...keys);
      }

      await this.redis.del(VEHICLES_KEYS_SET);
    } catch (error) {
      this.logger.warn(`Redis invalidation failed: ${this.toErrorMessage(error)}`);
    }
  }

  private toErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'unknown error';
  }
}
