// src/application/use-cases/UpdateTaskUseCase.ts

import { Task } from '../../domain/entities/Task';
import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { IEventPublisher } from '../services/IEventPublisher';
import { TaskId } from '../../domain/value-objects/TaskId';
import type { UpdateTaskDto } from '../dto/UpdateTaskDto';
import type { TaskDto } from '../dto/TaskDto';
import { TaskMapper } from '../mappers/TaskMapper';
import {
  TaskNotFoundError,
  InvalidDateFormatError,
  EmptyFieldError,
  FieldTooLongError,
} from '../errors/ApplicationErrors';

export class UpdateTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(id: string, dto: UpdateTaskDto): Promise<TaskDto> {
    // 1. Валидация входных данных
    this.validateDto(dto);

    // 2. Валидация ID
    const taskId = TaskId.fromString(id);

    // 3. Поиск задачи
    const task = await this.taskRepository.findById(taskId);
    if (!task) {
      throw new TaskNotFoundError(id);
    }

    // 4. Преобразование и применение изменений
    const domainData = TaskMapper.toDomainFromUpdate(dto);

    // Обновление статуса
    if (domainData.status) {
      if (domainData.status.isCompleted() && task.status.isPending()) {
        task.complete();
      } else if (domainData.status.isPending() && task.status.isCompleted()) {
        task.reopen();
      }
    }

    // Обновление остальных полей
    const updateFields: {
      title?: string;
      description?: string | null;
      dueDate?: any;
    } = {};

    if (domainData.title !== undefined) updateFields.title = domainData.title;
    if (domainData.description !== undefined)
      updateFields.description = domainData.description;
    if (domainData.dueDate !== undefined)
      updateFields.dueDate = domainData.dueDate;

    if (Object.keys(updateFields).length > 0) {
      task.updateDetails(updateFields);
    }

    // 5. Сохранение
    await this.taskRepository.save(task);

    // 6. События
    const events = task.getDomainEvents();
    await this.eventPublisher.publishMany(events);
    task.clearDomainEvents();

    // 7. Возврат DTO
    return TaskMapper.toDto(task);
  }

  private validateDto(dto: UpdateTaskDto): void {
    // Проверка title
    if (dto.title !== undefined) {
      if (dto.title.trim() === '') {
        throw new EmptyFieldError('title');
      }
      if (dto.title.length > Task.TITLE_MAX_LENGTH) {
        throw new FieldTooLongError(
          'title',
          Task.TITLE_MAX_LENGTH,
          dto.title.length,
        );
      }
    }

    // Проверка description
    if (dto.description !== undefined && dto.description !== null) {
      if (dto.description.length > Task.DESCRIPTION_MAX_LENGTH) {
        throw new FieldTooLongError(
          'description',
          Task.DESCRIPTION_MAX_LENGTH,
          dto.description.length,
        );
      }
    }

    // Проверка dueDate
    if (dto.dueDate !== undefined && dto.dueDate !== null) {
      const date = new Date(dto.dueDate);
      if (isNaN(date.getTime())) {
        throw new InvalidDateFormatError('dueDate', dto.dueDate);
      }
    }
  }
}
