// src/infrastructure/queue/RedisQueue.ts

import type { Redis } from 'ioredis';
import { redisClient } from '../cache/RedisClient';

export interface QueueMessage {
  type: string;
  payload: any;
  timestamp: number;
}

export class RedisQueue {
  private readonly queueName: string;
  private readonly client: Redis;

  constructor(queueName: string) {
    this.queueName = queueName;
    this.client = redisClient.getClient();
  }

  async enqueue(message: QueueMessage): Promise<void> {
    const serialized = JSON.stringify(message);
    await this.client.lpush(this.queueName, serialized);
  }

  async dequeue(): Promise<QueueMessage | null> {
    const result = await this.client.brpop(this.queueName, 5); // 5 sec timeout

    if (!result) {
      return null;
    }

    const [, serialized] = result;
    return JSON.parse(serialized);
  }

  async getQueueLength(): Promise<number> {
    return await this.client.llen(this.queueName);
  }
}
