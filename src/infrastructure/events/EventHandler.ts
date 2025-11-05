// src/infrastructure/events/EventHandler.ts

import { RedisQueue, type QueueMessage } from '../queue/RedisQueue';
import { container } from '../http/di/container';
import { redisClient } from '../cache/RedisClient';
import type { DomainEvent } from '../../domain/events/DomainEvent';
import {
  TaskCreatedEvent,
  TaskUpdatedEvent,
} from '../../domain/events/TaskEvents';
import { DueDate } from '../../domain/value-objects/DueDate';
import { TaskId } from '../../domain/value-objects/TaskId';

export class EventHandler {
  private readonly queue: RedisQueue;
  private readonly notificationService;
  private isRunning = false;

  constructor() {
    this.queue = new RedisQueue('domain-events');
    this.notificationService = container.getTaskNotificationService();
  }

  async start(): Promise<void> {
    this.isRunning = true;
    console.log('\n' + '='.repeat(60));
    console.log('🚀 EVENT HANDLER STARTED');
    console.log('='.repeat(60));
    console.log('Listening to queue: domain-events');
    console.log('Threshold: 24 hours');
    console.log('='.repeat(60) + '\n');

    while (this.isRunning) {
      try {
        // console.log('[EVENT-HANDLER] Waiting for events...');
        const message = await this.queue.dequeue();

        if (message) {
          console.log('\n[EVENT-HANDLER] 📨 Received event:', {
            type: message.type,
            timestamp: new Date(message.timestamp).toISOString(),
          });

          const event = this.reconstructEvent(message);

          if (event) {
            await this.notificationService.handleEvent(event);
            console.log('[EVENT-HANDLER] ✅ Event processed successfully\n');
          } else {
            console.warn(
              '[EVENT-HANDLER] ⚠️ Unknown event type:',
              message.type,
            );
          }
        }
      } catch (error) {
        console.error('[EVENT-HANDLER] ❌ Error processing event:', error);
      }
    }
  }

  stop(): void {
    this.isRunning = false;
    console.log('\n[EVENT-HANDLER] 🛑 Event handler stopped\n');
  }

  private readonly eventFactory = {
    'task.created': (payload: any) =>
      new TaskCreatedEvent(
        TaskId.fromString(payload.taskId),
        payload.title,
        payload.dueDate ? DueDate.fromString(payload.dueDate) : null,
      ),
    'task.updated': (payload: any) =>
      new TaskUpdatedEvent(
        TaskId.fromString(payload.taskId),
        payload.title,
        payload.dueDate ? DueDate.fromString(payload.dueDate) : null,
      ),
  };

  private reconstructEvent(message: QueueMessage): DomainEvent | null {
    const { type, payload } = message;

    const factory = this.eventFactory[type as keyof typeof this.eventFactory];

    if (factory) {
      return factory(payload);
    }

    return null;
  }
}

// Для запуска обработчика событий отдельным процессом
if (import.meta.main) {
  const handler = new EventHandler();

  process.on('SIGINT', async () => {
    console.log('\n[EVENT-HANDLER] Shutting down...');
    handler.stop();
    await redisClient.disconnect();
    process.exit(0);
  });

  handler.start().catch(console.error);
}
