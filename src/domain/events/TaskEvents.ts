// src/domain/events/TaskEvents.ts

import { DomainEvent } from './DomainEvent';
import type { TaskId } from '../value-objects/TaskId';
import type { DueDate } from '../value-objects/DueDate';

export class TaskCreatedEvent extends DomainEvent {
  constructor(
    readonly taskId: TaskId,
    readonly title: string,
    readonly dueDate: DueDate | null,
  ) {
    super();
  }

  get eventName(): string {
    return 'task.created';
  }
}

export class TaskCompletedEvent extends DomainEvent {
  constructor(readonly taskId: TaskId) {
    super();
  }

  get eventName(): string {
    return 'task.completed';
  }
}

export class TaskUpdatedEvent extends DomainEvent {
  constructor(
    readonly taskId: TaskId,
    readonly title: string,
    readonly dueDate: DueDate | null,
  ) {
    super();
  }

  get eventName(): string {
    return 'task.updated';
  }
}

export class TaskDeletedEvent extends DomainEvent {
  constructor(readonly taskId: TaskId) {
    super();
  }

  get eventName(): string {
    return 'task.deleted';
  }
}
