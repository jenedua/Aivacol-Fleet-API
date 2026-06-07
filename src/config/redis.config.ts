import { ConfigService } from '@nestjs/config';

export interface RedisConnectionConfig {
  host: string;
  port: number;
  vehiclesCacheTtl: number;
}

export function redisConfig(configService: ConfigService): RedisConnectionConfig {
  return {
    host: configService.getOrThrow<string>('REDIS_HOST'),
    port: configService.getOrThrow<number>('REDIS_PORT'),
    vehiclesCacheTtl: configService.get<number>('VEHICLES_CACHE_TTL', 60),
  };
}
