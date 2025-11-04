// src/application/use-cases/DeleteTaskUseCase.ts

import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { IEventPublisher } from '../services/IEventPublisher';
import { TaskId } from '../../domain/value-objects/TaskId';
import { TaskNotFoundError } from '../errors/ApplicationErrors';
import { TaskDeletedEvent } from '../../domain/events/TaskEvents';

export class DeleteTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(id: string): Promise<void> {
    // 1. Валидация ID
    const taskId = TaskId.fromString(id);

    // 2. Проверка существования
    const exists = await this.taskRepository.exists(taskId);
    if (!exists) {
      throw new TaskNotFoundError(id);
    }

    // 3. Удаление
    await this.taskRepository.delete(taskId);

    // 4. Публикация события
    const event = new TaskDeletedEvent(taskId);
    await this.eventPublisher.publish(event);
  }
}
