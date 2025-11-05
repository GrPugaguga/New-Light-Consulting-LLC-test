// src/domain/value-objects/DueDate.ts

export class DueDate {
  private readonly value: Date;

  private constructor(value: Date) {
    this.value = value;
  }

  static fromDate(date: Date): DueDate {
    if (!(date instanceof Date) || isNaN(date.getTime())) {
      throw new Error('Invalid date provided');
    }
    return new DueDate(new Date(date.getTime())); // Clone для иммутабельности
  }

  static fromString(dateString: string): DueDate {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error(`Invalid date string: ${dateString}`);
    }
    return new DueDate(date);
  }

  toDate(): Date {
    return new Date(this.value.getTime()); // Clone
  }

  isOverdue(): boolean {
    return this.value < new Date();
  }

  isDueSoon(hoursThreshold: number): boolean {
    const now = new Date();
    const threshold = new Date(now.getTime() + hoursThreshold * 60 * 60 * 1000);
    return this.value <= threshold && this.value >= now;
  }

  toString(): string {
    return this.value.toISOString();
  }

  toJSON(): string {
    return this.value.toISOString();
  }

  equals(other: DueDate): boolean {
    return this.value.getTime() === other.value.getTime();
  }
}
