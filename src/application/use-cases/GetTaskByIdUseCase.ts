// src/application/use-cases/GetTaskByIdUseCase.ts

import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import { TaskId } from '../../domain/value-objects/TaskId';
import { TaskNotFoundError } from '../errors/ApplicationErrors';
import type { TaskDto } from '../dto/TaskDto';
import { TaskMapper } from '../mappers/TaskMapper';

export class GetTaskByIdUseCase {
  constructor(private readonly taskRepository: ITaskRepository) {}

  async execute(id: string): Promise<TaskDto> {
    // 1. Валидация ID (если невалидный формат - выбросится InvalidTaskIdError из Domain)
    const taskId = TaskId.fromString(id);

    // 2. Поиск в репозитории
    const task = await this.taskRepository.findById(taskId);

    // 3. Проверка существования - выбрасываем Application ошибку
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    // 4. Преобразование Domain → DTO
    return TaskMapper.toDto(task);
  }
}
