// src/infrastructure/database/connection.ts

import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { config } from '../config/environment';
import * as schema from './schema';

// Создание клиента PostgreSQL
const queryClient = postgres(config.database.url, {
  max: 10,
  idle_timeout: 20,
  connect_timeout: 10,
});

// Drizzle instance
export const db = drizzle(queryClient, { schema });

// Для graceful shutdown
export async function closeDatabase(): Promise<void> {
  await queryClient.end();
}
