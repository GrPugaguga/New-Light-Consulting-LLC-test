// src/infrastructure/http/controllers/TaskController.ts

import type { CreateTaskUseCase } from '../../../application/use-cases/CreateTaskUseCase';
import type { GetTasksUseCase } from '../../../application/use-cases/GetTasksUseCase';
import type { GetTaskByIdUseCase } from '../../../application/use-cases/GetTaskByIdUseCase';
import type { UpdateTaskUseCase } from '../../../application/use-cases/UpdateTaskUseCase';
import type { DeleteTaskUseCase } from '../../../application/use-cases/DeleteTaskUseCase';
import type { CreateTaskDto } from '../../../application/dto/CreateTaskDto';
import type { UpdateTaskDto } from '../../../application/dto/UpdateTaskDto';
import type { TaskFilterDto } from '../../../application/dto/TaskFilterDto';

export class TaskController {
  constructor(
    private readonly createTaskUseCase: CreateTaskUseCase,
    private readonly getTasksUseCase: GetTasksUseCase,
    private readonly getTaskByIdUseCase: GetTaskByIdUseCase,
    private readonly updateTaskUseCase: UpdateTaskUseCase,
    private readonly deleteTaskUseCase: DeleteTaskUseCase,
  ) {}

  async createTask(dto: CreateTaskDto) {
    const task = await this.createTaskUseCase.execute(dto);
    return {
      success: true,
      data: task,
    };
  }

  async getTasks(filters: TaskFilterDto) {
    const tasks = await this.getTasksUseCase.execute(filters);
    return {
      success: true,
      data: tasks,
      count: tasks.length,
    };
  }

  async getTaskById(id: string) {
    const task = await this.getTaskByIdUseCase.execute(id);
    return {
      success: true,
      data: task,
    };
  }

  async updateTask(id: string, dto: UpdateTaskDto) {
    const task = await this.updateTaskUseCase.execute(id, dto);
    return {
      success: true,
      data: task,
    };
  }

  async deleteTask(id: string) {
    await this.deleteTaskUseCase.execute(id);
    return {
      success: true,
      message: 'Task deleted successfully',
    };
  }
}
