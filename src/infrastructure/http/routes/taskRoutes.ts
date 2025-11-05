// src/infrastructure/http/routes/taskRoutes.ts

import { Elysia } from 'elysia';
import type { TaskController } from '../controllers/TaskController';
import {
  createTaskSchema,
  updateTaskSchema,
  taskFilterSchema,
  taskIdSchema,
} from '../validators/taskSchemas';

export const createTaskRoutes = (controller: TaskController) => {
  return (
    new Elysia({ prefix: '/tasks' })
      // POST /tasks - Создание задачи
      .post(
        '/',
        async ({ body }) => {
          return await controller.createTask(body);
        },
        {
          body: createTaskSchema,
          detail: {
            summary: 'Create a new task',
            tags: ['Tasks'],
          },
        },
      )

      // GET /tasks - Получение всех задач с фильтрацией
      .get(
        '/',
        async ({ query }) => {
          return await controller.getTasks(query);
        },
        {
          query: taskFilterSchema,
          detail: {
            summary: 'Get all tasks',
            tags: ['Tasks'],
          },
        },
      )

      // GET /tasks/:id - Получение задачи по ID
      .get(
        '/:id',
        async ({ params }) => {
          return await controller.getTaskById(params.id);
        },
        {
          params: taskIdSchema,
          detail: {
            summary: 'Get task by ID',
            tags: ['Tasks'],
          },
        },
      )

      // PUT /tasks/:id - Обновление задачи
      .put(
        '/:id',
        async ({ params, body }) => {
          return await controller.updateTask(params.id, body);
        },
        {
          params: taskIdSchema,
          body: updateTaskSchema,
          detail: {
            summary: 'Update task',
            tags: ['Tasks'],
          },
        },
      )

      // DELETE /tasks/:id - Удаление задачи
      .delete(
        '/:id',
        async ({ params }) => {
          return await controller.deleteTask(params.id);
        },
        {
          params: taskIdSchema,
          detail: {
            summary: 'Delete task',
            tags: ['Tasks'],
          },
        },
      )
  );
};
