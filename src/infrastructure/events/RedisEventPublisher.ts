// src/infrastructure/events/RedisEventPublisher.ts

import type { IEventPublisher } from '../../application/services/IEventPublisher';
import type { DomainEvent } from '../../domain/events/DomainEvent';
import { RedisQueue, type QueueMessage } from '../queue/RedisQueue';
import { EventPublishingError } from '../../application/errors/ApplicationErrors';

export class RedisEventPublisher implements IEventPublisher {
  private readonly queue: RedisQueue;

  constructor() {
    this.queue = new RedisQueue('domain-events');
  }

  async publish(event: DomainEvent): Promise<void> {
    try {
      const payload = this.serializeEvent(event);

      const message: QueueMessage = {
        type: event.eventName,
        payload: payload,
        timestamp: event.occurredAt.getTime(),
      };

      await this.queue.enqueue(message);
    } catch (error) {
      throw new EventPublishingError(
        event.eventName,
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }

  async publishMany(events: DomainEvent[]): Promise<void> {
    await Promise.all(events.map((event) => this.publish(event)));
  }

  private serializeEvent(event: DomainEvent): any {
    const plainObject = JSON.parse(JSON.stringify(event));

    plainObject.eventName = event.eventName;

    return plainObject;
  }
}
