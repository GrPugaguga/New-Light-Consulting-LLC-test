// src/application/use-cases/GetTasksUseCase.ts

import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { TaskFilterDto } from '../dto/TaskFilterDto';
import type { TaskDto } from '../dto/TaskDto';
import { TaskMapper } from '../mappers/TaskMapper';

export class GetTasksUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(filters?: TaskFilterDto): Promise<TaskDto[]> {
    // 1. Преобразование фильтра DTO → Domain
    const domainFilters = filters?.status
      ? { status: TaskMapper.parseStatusFilter(filters.status) }
      : undefined;

    // 2. Получение задач из репозитория
    const tasks = await this.taskRepository.findAll(domainFilters);

    // 3. Преобразование Domain → DTO
    return TaskMapper.toDtoList(tasks);
  }
}
