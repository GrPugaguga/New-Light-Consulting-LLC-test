// src/domain/errors/TaskErrors.ts

export abstract class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class TaskValidationError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

export class TaskBusinessRuleError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

export class InvalidTaskIdError extends TaskValidationError {
  constructor(message: string) {
    super(message);
  }
}

export class EmptyTaskTitleError extends TaskValidationError {
  constructor() {
    super('Task title cannot be empty');
  }
}

export class TaskAlreadyCompletedError extends TaskBusinessRuleError {
  constructor() {
    super('Task is already completed');
  }
}

export class TaskAlreadyPendingError extends TaskBusinessRuleError {
  constructor() {
    super('Task is already pending');
  }
}

export class CompletedTaskCannotBeModifiedError extends TaskBusinessRuleError {
  constructor() {
    super('Completed task cannot be modified');
  }
}

export class InvalidStatusTransitionError extends TaskBusinessRuleError {
  constructor(from: string, to: string) {
    super(`Cannot transition from status "${from}" to "${to}"`);
  }
}

export class InvalidStatusValueError extends TaskValidationError {
  constructor(value: string, allowed: readonly string[]) {
    super(
      `Invalid task status: "${value}". Allowed values: ${allowed.join(', ')}`,
    );
  }
}
