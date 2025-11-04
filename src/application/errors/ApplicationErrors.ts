// src/application/errors/ApplicationErrors.ts

export abstract class ApplicationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends ApplicationError {
  constructor(
    message: string,
    public readonly field?: string,
    public readonly value?: unknown,
  ) {
    super(message);
  }
}

export class TaskNotFoundError extends ApplicationError {
  constructor(public readonly taskId: string) {
    super(`Task with ID "${taskId}" not found`);
  }
}

export class InvalidInputError extends ValidationError {
  constructor(field: string, value: unknown, reason: string) {
    super(`Invalid value for field "${field}": ${reason}`, field, value);
  }
}

export class MissingRequiredFieldError extends ValidationError {
  constructor(field: string) {
    super(`Required field "${field}" is missing`, field);
  }
}

export class InvalidDateFormatError extends ValidationError {
  constructor(field: string, value: unknown) {
    super(
      `Invalid date format for field "${field}". Expected ISO 8601 format (e.g., "2025-11-05T10:00:00Z")`,
      field,
      value,
    );
  }
}

export class EmptyFieldError extends ValidationError {
  constructor(field: string) {
    super(`Field "${field}" cannot be empty`, field);
  }
}

export class FieldTooLongError extends ValidationError {
  constructor(field: string, maxLength: number, actualLength: number) {
    super(
      `Field "${field}" exceeds maximum length of ${maxLength} characters (got ${actualLength})`,
      field,
      actualLength,
    );
  }
}

export class UseCaseExecutionError extends ApplicationError {
  constructor(
    useCaseName: string,
    public readonly originalError: Error,
  ) {
    super(`Error executing ${useCaseName}: ${originalError.message}`);
  }
}

export class EventPublishingError extends ApplicationError {
  constructor(
    eventName: string,
    public readonly originalError: Error,
  ) {
    super(`Failed to publish event "${eventName}": ${originalError.message}`);
  }
}

export class RepositoryError extends ApplicationError {
  constructor(
    operation: string,
    public readonly originalError: Error,
  ) {
    super(
      `Repository operation "${operation}" failed: ${originalError.message}`,
    );
  }
}

export class ConflictError extends ApplicationError {
  constructor(
    message: string,
    public readonly conflictingField?: string,
  ) {
    super(message);
  }
}

export class OperationNotAllowedError extends ApplicationError {
  constructor(operation: string, reason: string) {
    super(`Operation "${operation}" is not allowed: ${reason}`);
  }
}
