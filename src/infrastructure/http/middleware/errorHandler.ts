// src/infrastructure/http/middleware/errorHandler.ts

import type { Elysia } from 'elysia';
import { DomainError } from '../../../domain/errors/TaskErrors';
import {
  ApplicationError,
  ValidationError,
  TaskNotFoundError,
} from '../../../application/errors/ApplicationErrors';

export const errorHandler = (app: Elysia) => {
  return app.onError(({ code, error, set }) => {
    console.error('[ERROR]', error);

    // Domain errors → 422 Unprocessable Entity
    if (error instanceof DomainError) {
      set.status = 422;
      return {
        error: 'Domain Error',
        message: error.message,
        type: error.constructor.name,
      };
    }

    // TaskNotFoundError → 404
    if (error instanceof TaskNotFoundError) {
      set.status = 404;
      return {
        error: 'Not Found',
        message: error.message,
        taskId: error.taskId,
      };
    }

    // ValidationError → 400
    if (error instanceof ValidationError) {
      set.status = 400;
      return {
        error: 'Validation Error',
        message: error.message,
        field: error.field,
        value: error.value,
      };
    }

    // Application errors → 400
    if (error instanceof ApplicationError) {
      set.status = 400;
      return {
        error: 'Application Error',
        message: error.message,
        type: error.constructor.name,
      };
    }

    // Elysia validation errors
    if (code === 'VALIDATION') {
      set.status = 400;
      return {
        error: 'Validation Error',
        message: 'Invalid request data',
        details: error.message,
      };
    }

    // Parse errors
    if (code === 'PARSE') {
      set.status = 400;
      return {
        error: 'Parse Error',
        message: 'Invalid JSON format',
      };
    }

    // Not Found
    if (code === 'NOT_FOUND') {
      set.status = 404;
      return {
        error: 'Not Found',
        message: 'Route not found',
      };
    }

    // Internal Server Error (по умолчанию)
    set.status = 500;
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      error: 'Internal Server Error',
      message:
        process.env.NODE_ENV === 'development'
          ? errorMessage
          : 'An unexpected error occurred',
    };
  });
};
