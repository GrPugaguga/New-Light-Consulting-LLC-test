// src/application/services/INotificationService.ts

export interface INotificationService {
  scheduleTaskDueNotification(
    taskId: string,
    title: string,
    dueDate: Date,
  ): Promise<void>;
}
