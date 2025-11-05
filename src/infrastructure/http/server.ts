// src/infrastructure/http/server.ts

import { Elysia } from 'elysia';
import { swagger } from '@elysiajs/swagger';
import { cors } from '@elysiajs/cors';
import { createTaskRoutes } from './routes/taskRoutes';
import { errorHandler } from './middleware/errorHandler';
import { logger } from './middleware/logger';
import { container } from './di/container';
import { config } from '../config/environment';

export function createServer() {
  const app = new Elysia();

  // Middleware
  app.use(cors());
  app.use(logger);
  app.use(errorHandler);

  // Swagger документация
  app.use(
    swagger({
      documentation: {
        info: {
          title: 'Task Management API',
          version: '1.0.0',
          description: 'DDD Clean Architecture Task Management Service',
        },
        tags: [
          { name: 'Tasks', description: 'Task management endpoints' },
          { name: 'Health', description: 'Health check endpoints' },
        ],
      },
    }),
  );

  // Health check endpoint
  app.get(
    '/health',
    () => ({
      status: 'ok',
      timestamp: new Date().toISOString(),
      environment: config.nodeEnv,
    }),
    {
      detail: {
        summary: 'Health check',
        tags: ['Health'],
      },
    },
  );

  // Task routes
  app.use(createTaskRoutes(container.taskController));

  return app;
}

export function startServer() {
  const app = createServer();

  app.listen(config.port, () => {
    console.log(`
    ================================
   Environment: ${config.nodeEnv.padEnd(38)}
   Port:        ${config.port.toString().padEnd(38)}
                                                       
   API:         http://localhost:${config.port.toString().padEnd(23)}
   Swagger:     http://localhost:${config.port}/swagger${' '.repeat(15)}

    `);
  });

  return app;
}
