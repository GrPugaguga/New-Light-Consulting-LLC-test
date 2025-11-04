// src/application/dto/UpdateTaskDto.ts

export interface UpdateTaskDto {
  title?: string;
  description?: string | null;
  dueDate?: string | null;
  status?: string;
}
