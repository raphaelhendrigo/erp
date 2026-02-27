import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import Redis from 'ioredis';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

  async check() {
    const redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');
    try {
      await this.prisma.$queryRawUnsafe('SELECT 1');
      const pong = await redis.ping();

      return {
        status: 'ok',
        timestamp: new Date().toISOString(),
        checks: {
          database: 'ok',
          redis: pong,
        },
      };
    } finally {
      redis.disconnect();
    }
  }
}
