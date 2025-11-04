// src/application/services/IEventPublisher.ts

import type { DomainEvent } from '../../domain/events/DomainEvent';

export interface IEventPublisher {
  publish(event: DomainEvent): Promise<void>;
  publishMany(events: DomainEvent[]): Promise<void>;
}
