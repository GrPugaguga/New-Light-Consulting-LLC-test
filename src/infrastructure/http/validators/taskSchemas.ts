// src/infrastructure/http/validators/taskSchemas.ts

import { t } from 'elysia';

// Схема для создания задачи
export const createTaskSchema = t.Object({
  title: t.String({ minLength: 1, maxLength: 255 }),
  description: t.Optional(t.Union([t.String({ maxLength: 2000 }), t.Null()])),
  dueDate: t.Optional(
    t.Union([
      t.String({ format: 'date-time', example: new Date().toISOString() }),
      t.Null(),
    ]),
  ),
});

// Схема для обновления задачи
export const updateTaskSchema = t.Object({
  title: t.Optional(t.String({ minLength: 1, maxLength: 255 })),
  description: t.Optional(t.Union([t.String({ maxLength: 2000 }), t.Null()])),
  dueDate: t.Optional(
    t.Union([
      t.String({ format: 'date-time', example: new Date().toISOString() }),
      t.Null(),
    ]),
  ),
  status: t.Optional(t.Union([t.Literal('pending'), t.Literal('completed')])),
});

// Схема для query параметров (фильтр)
export const taskFilterSchema = t.Object({
  status: t.Optional(t.Union([t.Literal('pending'), t.Literal('completed')])),
});

// Схема для ID в path параметрах
export const taskIdSchema = t.Object({
  id: t.String({ format: 'uuid' }),
});
