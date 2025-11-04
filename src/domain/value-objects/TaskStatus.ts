// src/domain/value-objects/TaskStatus.ts

import { InvalidStatusValueError } from '../errors/TaskErrors';

export class TaskStatus {
  private static readonly VALID_STATUSES = ['pending', 'completed'] as const;
  private readonly value: (typeof TaskStatus.VALID_STATUSES)[number];

  private constructor(value: (typeof TaskStatus.VALID_STATUSES)[number]) {
    this.value = value;
  }

  static pending(): TaskStatus {
    return new TaskStatus('pending');
  }

  static completed(): TaskStatus {
    return new TaskStatus('completed');
  }

  static fromString(value: string): TaskStatus {
    if (!TaskStatus.VALID_STATUSES.includes(value as any)) {
      throw new InvalidStatusValueError(value, TaskStatus.VALID_STATUSES);
    }
    return new TaskStatus(value as (typeof TaskStatus.VALID_STATUSES)[number]);
  }

  isPending(): boolean {
    return this.value === 'pending';
  }

  isCompleted(): boolean {
    return this.value === 'completed';
  }

  canTransitionTo(newStatus: TaskStatus): boolean {
    // Бизнес-правило: можно переходить между любыми статусами
    // Если добавятся новые статусы, здесь будет логика переходов
    return true;
  }

  toString(): string {
    return this.value;
  }

  equals(other: TaskStatus): boolean {
    return this.value === other.value;
  }
}
