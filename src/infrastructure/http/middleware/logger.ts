// src/infrastructure/http/middleware/logger.ts

import type { Elysia } from 'elysia';

export const logger = (app: Elysia) => {
  return app
    .onRequest(({ request }) => {
      const timestamp = new Date().toISOString();
      const url = new URL(request.url);
      console.log(`[${timestamp}] ${request.method} ${url.pathname}`);
    })
    .onAfterHandle(({ request, set }) => {
      const timestamp = new Date().toISOString();
      const url = new URL(request.url);
      console.log(
        `[${timestamp}] ${request.method} ${url.pathname} → ${set.status || 200}`,
      );
    });
};
