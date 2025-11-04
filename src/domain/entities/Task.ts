// src/domain/entities/Task.ts

import { TaskId } from '../value-objects/TaskId';
import { TaskStatus } from '../value-objects/TaskStatus';
import { DueDate } from '../value-objects/DueDate';
import {
  EmptyTaskTitleError,
  TaskAlreadyCompletedError,
  TaskAlreadyPendingError,
  CompletedTaskCannotBeModifiedError,
  InvalidStatusTransitionError,
} from '../errors/TaskErrors';
import type { DomainEvent } from '../events/DomainEvent';
import {
  TaskCreatedEvent,
  TaskCompletedEvent,
  TaskUpdatedEvent,
} from '../events/TaskEvents';

export class Task {
  private readonly _id: TaskId;
  private _title: string;
  private _description: string | null;
  private _status: TaskStatus;
  private _dueDate: DueDate | null;
  private _createdAt: Date;
  private _updatedAt: Date;
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    id: TaskId,
    title: string,
    description: string | null,
    status: TaskStatus,
    dueDate: DueDate | null,
    createdAt: Date,
    updatedAt: Date,
  ) {
    this._id = id;
    this._title = title;
    this._description = description;
    this._status = status;
    this._dueDate = dueDate;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
  }

  // Factory method для создания новой задачи
  static create(
    title: string,
    description: string | null,
    dueDate: DueDate | null,
  ): Task {
    if (!title || title.trim() === '') {
      throw new EmptyTaskTitleError();
    }

    const id = TaskId.create();
    const status = TaskStatus.pending();
    const now = new Date();

    const task = new Task(
      id,
      title.trim(),
      description,
      status,
      dueDate,
      now,
      now,
    );

    // Доменное событие
    task.addDomainEvent(new TaskCreatedEvent(id, title, dueDate));

    return task;
  }

  // Factory method для восстановления из БД
  static restore(
    id: TaskId,
    title: string,
    description: string | null,
    status: TaskStatus,
    dueDate: DueDate | null,
    createdAt: Date,
    updatedAt: Date,
  ): Task {
    return new Task(
      id,
      title,
      description,
      status,
      dueDate,
      createdAt,
      updatedAt,
    );
  }

  // Геттеры (readonly снаружи)
  get id(): TaskId {
    return this._id;
  }

  get title(): string {
    return this._title;
  }

  get description(): string | null {
    return this._description;
  }

  get status(): TaskStatus {
    return this._status;
  }

  get dueDate(): DueDate | null {
    return this._dueDate;
  }

  get createdAt(): Date {
    return new Date(this._createdAt);
  }

  get updatedAt(): Date {
    return new Date(this._updatedAt);
  }

  // Доменные методы
  complete(): void {
    const newStatus = TaskStatus.completed();
    if (!this._status.canTransitionTo(newStatus)) {
      throw new InvalidStatusTransitionError(
        this._status.toString(),
        newStatus.toString(),
      );
    }

    this._status = newStatus;
    this._updatedAt = new Date();
    this.addDomainEvent(new TaskCompletedEvent(this._id));
  }

  reopen(): void {
    const newStatus = TaskStatus.pending();
    if (!this._status.canTransitionTo(newStatus)) {
      throw new InvalidStatusTransitionError(
        this._status.toString(),
        newStatus.toString(),
      );
    }

    this._status = newStatus;
    this._updatedAt = new Date();
  }

  updateDetails(data: {
    title?: string;
    description?: string | null;
    dueDate?: DueDate | null;
  }): void {
    if (this._status.isCompleted()) {
      throw new CompletedTaskCannotBeModifiedError();
    }

    if (data.title !== undefined) {
      if (!data.title || data.title.trim() === '') {
        throw new EmptyTaskTitleError();
      }
      this._title = data.title.trim();
    }

    if (data.description !== undefined) {
      this._description = data.description;
    }

    if (data.dueDate !== undefined) {
      this._dueDate = data.dueDate;
    }

    this._updatedAt = new Date();
    this.addDomainEvent(new TaskUpdatedEvent(this._id, this._dueDate));
  }

  isDueSoon(hoursThreshold: number): boolean {
    if (!this._dueDate || this._status.isCompleted()) {
      return false;
    }
    return this._dueDate.isDueSoon(hoursThreshold);
  }

  isOverdue(): boolean {
    if (!this._dueDate || this._status.isCompleted()) {
      return false;
    }
    return this._dueDate.isOverdue();
  }

  // Работа с доменными событиями
  getDomainEvents(): DomainEvent[] {
    return [...this._domainEvents];
  }

  clearDomainEvents(): void {
    this._domainEvents = [];
  }

  private addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }
}
