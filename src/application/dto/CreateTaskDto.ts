// src/application/dto/CreateTaskDto.ts

export interface CreateTaskDto {
  title: string;
  description?: string | null;
  dueDate?: string | null;
}
