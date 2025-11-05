// src/infrastructure/http/di/container.ts

import { DrizzleTaskRepository } from '../../database/repositories/DrizzleTaskRepository';
import { RedisEventPublisher } from '../../events/RedisEventPublisher';
import { LogNotificationService } from '../../notifications/LogNotificationService';
import { TaskNotificationService } from '../../../application/services/TaskNotificationService';
import { CreateTaskUseCase } from '../../../application/use-cases/CreateTaskUseCase';
import { GetTasksUseCase } from '../../../application/use-cases/GetTasksUseCase';
import { GetTaskByIdUseCase } from '../../../application/use-cases/GetTaskByIdUseCase';
import { UpdateTaskUseCase } from '../../../application/use-cases/UpdateTaskUseCase';
import { DeleteTaskUseCase } from '../../../application/use-cases/DeleteTaskUseCase';
import { TaskController } from '../controllers/TaskController';
import { config } from '../../config/environment';

// Создаём контейнер зависимостей
export class Container {
  // Infrastructure Layer
  private readonly taskRepository = new DrizzleTaskRepository();
  private readonly eventPublisher = new RedisEventPublisher();
  private readonly notificationService = new LogNotificationService();

  // Application Layer
  private readonly taskNotificationService = new TaskNotificationService(
    this.notificationService,
    config.notification.thresholdHours,
  );

  // Use Cases
  private readonly createTaskUseCase = new CreateTaskUseCase(
    this.taskRepository,
    this.eventPublisher,
  );

  private readonly getTasksUseCase = new GetTasksUseCase(this.taskRepository);

  private readonly getTaskByIdUseCase = new GetTaskByIdUseCase(
    this.taskRepository,
  );

  private readonly updateTaskUseCase = new UpdateTaskUseCase(
    this.taskRepository,
    this.eventPublisher,
  );

  private readonly deleteTaskUseCase = new DeleteTaskUseCase(
    this.taskRepository,
    this.eventPublisher,
  );

  // Controllers
  public readonly taskController = new TaskController(
    this.createTaskUseCase,
    this.getTasksUseCase,
    this.getTaskByIdUseCase,
    this.updateTaskUseCase,
    this.deleteTaskUseCase,
  );

  // Для обработки событий
  public getTaskNotificationService() {
    return this.taskNotificationService;
  }
}

// Singleton instance
export const container = new Container();
