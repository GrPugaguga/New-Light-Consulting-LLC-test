// src/domain/value-objects/TaskId.ts

import { InvalidTaskIdError } from '../errors/TaskErrors';

export class TaskId {
  private readonly value: string;

  private static readonly UUID_V4_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  private constructor(value: string) {
    this.value = value;
  }

  static create(): TaskId {
    return new TaskId(crypto.randomUUID());
  }

  static fromString(value: string): TaskId {
    if (!value || typeof value !== 'string') {
      throw new InvalidTaskIdError('TaskId must be a non-empty string');
    }

    const trimmedValue = value.trim();

    if (trimmedValue.length === 0) {
      throw new InvalidTaskIdError('TaskId cannot be empty');
    }

    if (!TaskId.UUID_V4_PATTERN.test(trimmedValue)) {
      throw new InvalidTaskIdError(
        `TaskId must be a valid UUID v4: ${trimmedValue}`,
      );
    }

    return new TaskId(value);
  }

  toString(): string {
    return this.value;
  }

  toJSON(): string {
    return this.value;
  }

  equals(other: TaskId): boolean {
    return this.value === other.value;
  }
}
