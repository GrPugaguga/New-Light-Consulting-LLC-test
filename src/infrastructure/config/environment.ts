// src/infrastructure/config/environment.ts

export const config = {
  port: parseInt(process.env.PORT || '3000'),
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://taskuser:taskpass@localhost:5432/taskdb',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  notification: {
    thresholdHours: parseInt(process.env.NOTIFICATION_THRESHOLD_HOURS || '24'),
  },
} as const;
