import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class JobsQueueService implements OnModuleDestroy {
  private readonly queue: Queue;

  constructor() {
    this.queue = new Queue('suas-jobs', {
      connection: {
        host: (process.env.REDIS_URL ?? 'redis://localhost:6379').replace('redis://', '').split(':')[0],
        port: Number((process.env.REDIS_URL ?? 'redis://localhost:6379').split(':')[2] ?? '6379'),
      },
    });
  }

  add(name: string, data: Record<string, unknown>) {
    return this.queue.add(name, data);
  }

  async onModuleDestroy() {
    await this.queue.close();
  }
}
