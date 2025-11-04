// src/application/mappers/TaskMapper.ts

import { Task } from '../../domain/entities/Task';
import { TaskStatus } from '../../domain/value-objects/TaskStatus';
import { DueDate } from '../../domain/value-objects/DueDate';
import type { TaskDto } from '../dto/TaskDto';
import type { CreateTaskDto } from '../dto/CreateTaskDto';
import type { UpdateTaskDto } from '../dto/UpdateTaskDto';

export class TaskMapper {
  // Domain → DTO (Domain Value Objects → примитивы)
  static toDto(task: Task): TaskDto {
    return {
      id: task.id.toString(), // TaskId → string
      title: task.title,
      description: task.description,
      status: task.status.toString(), // TaskStatus → string
      dueDate: task.dueDate?.toString() ?? null, // DueDate → string | null
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    };
  }

  // CreateTaskDto → Domain (примитивы → Domain Value Objects)
  static toDomainFromCreate(dto: CreateTaskDto): {
    title: string;
    description: string | null;
    dueDate: DueDate | null;
  } {
    return {
      title: dto.title,
      description: dto.description ?? null,
      dueDate: dto.dueDate ? DueDate.fromString(dto.dueDate) : null,
    };
  }

  // UpdateTaskDto → Domain (для обновления)
  static toDomainFromUpdate(dto: UpdateTaskDto): {
    title?: string;
    description?: string | null;
    dueDate?: DueDate | null;
    status?: TaskStatus;
  } {
    return {
      title: dto.title,
      description: dto.description,
      dueDate: dto.dueDate ? DueDate.fromString(dto.dueDate) : null,
      status: dto.status ? TaskStatus.fromString(dto.status) : undefined,
    };
  }

  // Для фильтров
  static parseStatusFilter(statusString?: string): TaskStatus | undefined {
    if (!statusString) return undefined;
    return TaskStatus.fromString(statusString); // string → TaskStatus
  }

  // Массив
  static toDtoList(tasks: Task[]): TaskDto[] {
    return tasks.map((task) => this.toDto(task));
  }
}
