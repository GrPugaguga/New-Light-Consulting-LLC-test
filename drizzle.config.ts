import type { Config } from 'drizzle-kit';

export default {
  dialect: 'postgresql',
  schema: './src/infrastructure/database/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url:
      process.env.DATABASE_URL ||
      'postgresql://taskuser:taskpass@localhost:5432/taskdb',
  },
} as Config;
