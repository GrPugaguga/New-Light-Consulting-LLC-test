import type { Config } from 'drizzle-kit';
import { config } from './src/config';

export default {
  dialect: 'postgresql',
  schema: './src/infrastructure/database/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: config.DATABASE_URL,
  },
} as Config;
