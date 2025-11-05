// src/index.ts

import { startServer } from './infrastructure/http/server';
import { closeDatabase } from './infrastructure/database/connection';
import { redisClient } from './infrastructure/cache/RedisClient';

// Запуск сервера
const server = startServer();

// Graceful shutdown
const shutdown = async () => {
  console.log('\n[SHUTDOWN] Shutting down gracefully...');

  try {
    // Остановка HTTP сервера
    await server.stop();
    console.log('[SHUTDOWN] HTTP server stopped');

    // Закрытие БД
    await closeDatabase();
    console.log('[SHUTDOWN] Database connection closed');

    // Закрытие Redis
    await redisClient.disconnect();
    console.log('[SHUTDOWN] Redis connection closed');

    process.exit(0);
  } catch (error) {
    console.error('[SHUTDOWN] Error during shutdown:', error);
    process.exit(1);
  }
};

// Обработка сигналов завершения
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Обработка необработанных ошибок
process.on('unhandledRejection', (reason, promise) => {
  console.error('[ERROR] Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[ERROR] Uncaught Exception:', error);
  shutdown();
});
