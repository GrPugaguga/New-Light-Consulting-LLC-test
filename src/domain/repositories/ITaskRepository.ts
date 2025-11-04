// src/domain/repositories/ITaskRepository.ts

import type { Task } from '../entities/Task';
import type { TaskId } from '../value-objects/TaskId';
import type { TaskStatus } from '../value-objects/TaskStatus';

export interface ITaskRepository {
  save(task: Task): Promise<void>;
  findById(id: TaskId): Promise<Task | null>;
  findAll(filters?: { status?: TaskStatus }): Promise<Task[]>;
  delete(id: TaskId): Promise<void>;
  exists(id: TaskId): Promise<boolean>;
}
