// src/application/use-cases/CreateTaskUseCase.ts

import { Task } from '../../domain/entities/Task';
import type { ITaskRepository } from '../../domain/repositories/ITaskRepository';
import type { IEventPublisher } from '../services/IEventPublisher';
import type { CreateTaskDto } from '../dto/CreateTaskDto';
import type { TaskDto } from '../dto/TaskDto';
import { TaskMapper } from '../mappers/TaskMapper';
import {
  ApplicationError,
  EmptyFieldError,
  InvalidDateFormatError,
  FieldTooLongError,
  UseCaseExecutionError,
} from '../errors/ApplicationErrors';
import { DomainError } from '../../domain/errors/TaskErrors';

export class CreateTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventPublisher: IEventPublisher,
  ) {}

  async execute(dto: CreateTaskDto): Promise<TaskDto> {
    try {
      // 1. Валидация входных данных
      this.validateDto(dto);

      // 2. Преобразование DTO → Domain
      const { title, description, dueDate } =
        TaskMapper.toDomainFromCreate(dto);

      // 3. Создание доменной сущности
      const task = Task.create(title, description, dueDate);

      // 4. Сохранение
      await this.taskRepository.save(task);

      // 5. Публикация событий
      const events = task.getDomainEvents();
      await this.eventPublisher.publishMany(events);
      task.clearDomainEvents();

      // 6. Возврат DTO
      return TaskMapper.toDto(task);
    } catch (error) {
      // Пробрасываем наши ошибки как есть
      if (error instanceof ApplicationError || error instanceof DomainError) {
        throw error;
      }

      // Оборачиваем неизвестные ошибки
      throw new UseCaseExecutionError(
        'CreateTaskUseCase',
        error instanceof Error ? error : new Error(String(error)),
      );
    }
  }

  private validateDto(dto: CreateTaskDto): void {
    // Проверка title
    if (!dto.title || dto.title.trim() === '') {
      throw new EmptyFieldError('title');
    }

    if (dto.title.length > Task.TITLE_MAX_LENGTH) {
      throw new FieldTooLongError(
        'title',
        Task.TITLE_MAX_LENGTH,
        dto.title.length,
      );
    }

    // Проверка description
    if (
      dto.description &&
      dto.description.length > Task.DESCRIPTION_MAX_LENGTH
    ) {
      throw new FieldTooLongError(
        'description',
        Task.DESCRIPTION_MAX_LENGTH,
        dto.description.length,
      );
    }

    // Проверка dueDate
    if (dto.dueDate) {
      const date = new Date(dto.dueDate);
      if (isNaN(date.getTime())) {
        throw new InvalidDateFormatError('dueDate', dto.dueDate);
      }
    }
  }
}
