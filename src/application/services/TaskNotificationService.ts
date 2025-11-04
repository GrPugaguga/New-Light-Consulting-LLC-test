// src/application/services/TaskNotificationService.ts

import type { INotificationService } from './INotificationService';
import type { DomainEvent } from '../../domain/events/DomainEvent';
import {
  TaskCreatedEvent,
  TaskUpdatedEvent,
} from '../../domain/events/TaskEvents';
import type { DueDate } from '../../domain/value-objects/DueDate';

export class TaskNotificationService {
  constructor(
    private readonly notificationService: INotificationService,
    private readonly notificationThresholdHours: number = 24,
  ) {}

  async handleEvent(event: DomainEvent): Promise<void> {
    if (
      event instanceof TaskCreatedEvent ||
      event instanceof TaskUpdatedEvent
    ) {
      await this.checkAndScheduleNotification(
        event.taskId.toString(),
        event.title,
        event.dueDate,
      );
    }
  }

  private async checkAndScheduleNotification(
    taskId: string,
    title: string,
    dueDate: DueDate | null,
  ): Promise<void> {
    if (!dueDate) return;

    const isDueSoon = dueDate.isDueSoon(this.notificationThresholdHours);

    if (isDueSoon) {
      await this.notificationService.scheduleTaskDueNotification(
        taskId,
        title,
        dueDate.toDate(),
      );
    }
  }
}
