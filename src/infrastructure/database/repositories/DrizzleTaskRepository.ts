// src/infrastructure/database/repositories/DrizzleTaskRepository.ts

import { eq } from 'drizzle-orm';
import type { ITaskRepository } from '../../../domain/repositories/ITaskRepository';
import { Task } from '../../../domain/entities/Task';
import { TaskId } from '../../../domain/value-objects/TaskId';
import { TaskStatus } from '../../../domain/value-objects/TaskStatus';
import { DueDate } from '../../../domain/value-objects/DueDate';
import { db } from '../connection';
import { tasks, type TaskRow } from '../schema';

export class DrizzleTaskRepository implements ITaskRepository {
  async save(task: Task): Promise<void> {
    const row = this.toDatabase(task);

    // Upsert: insert или update если уже существует
    await db
      .insert(tasks)
      .values(row)
      .onConflictDoUpdate({
        target: tasks.id,
        set: {
          title: row.title,
          description: row.description,
          status: row.status,
          dueDate: row.dueDate,
          updatedAt: row.updatedAt,
        },
      });
  }

  async findById(id: TaskId): Promise<Task | null> {
    const rows = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id.toString()))
      .limit(1);

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    if (!row) {
      return null;
    }

    return this.toDomain(row);
  }

  async findAll(filters?: { status?: TaskStatus }): Promise<Task[]> {
    let query = db.select().from(tasks).$dynamic();

    // Применение фильтра по статусу
    if (filters?.status) {
      query = query.where(
        eq(tasks.status, filters.status.toString() as 'pending' | 'completed'),
      );
    }

    const rows = await query;
    return rows.map((row) => this.toDomain(row));
  }

  async delete(id: TaskId): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id.toString()));
  }

  async exists(id: TaskId): Promise<boolean> {
    const rows = await db
      .select({ id: tasks.id })
      .from(tasks)
      .where(eq(tasks.id, id.toString()))
      .limit(1);

    return rows.length > 0;
  }

  // Маппинг: Domain → Database
  private toDatabase(task: Task): typeof tasks.$inferInsert {
    return {
      id: task.id.toString(),
      title: task.title,
      description: task.description,
      status: task.status.toString() as 'pending' | 'completed',
      dueDate: task.dueDate ? task.dueDate.toDate() : null,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    };
  }

  // Маппинг: Database → Domain
  private toDomain(row: TaskRow): Task {
    return Task.restore(
      TaskId.fromString(row.id),
      row.title,
      row.description,
      TaskStatus.fromString(row.status),
      row.dueDate ? DueDate.fromDate(row.dueDate) : null,
      row.createdAt,
      row.updatedAt,
    );
  }
}
