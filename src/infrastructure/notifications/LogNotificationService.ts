// src/infrastructure/notifications/LogNotificationService.ts

import type { INotificationService } from '../../application/services/INotificationService';

export class LogNotificationService implements INotificationService {
  async scheduleTaskDueNotification(
    taskId: string,
    title: string,
    dueDate: Date,
  ): Promise<void> {
    const now = new Date();
    const timeUntilDue = dueDate.getTime() - now.getTime();
    const hoursUntilDue = Math.round(timeUntilDue / (1000 * 60 * 60));

    console.log('\n' + '='.repeat(60));
    console.log('🔔 NOTIFICATION: Task Due Soon!');
    console.log('='.repeat(60));
    console.log(`Task ID:     ${taskId}`);
    console.log(`Title:       ${title}`);
    console.log(`Due Date:    ${dueDate.toISOString()}`);
    console.log(`Time Until:  ${hoursUntilDue} hours`);
    console.log(
      `Message:     Task "${title}" is due in ${hoursUntilDue} hours!`,
    );
    console.log('='.repeat(60) + '\n');
  }
}
