import { describe, expect, it } from 'vitest';
import { formatFullDate, todayDateString } from './today';

describe('todayDateString', () => {
  it('formats as zero-padded YYYY-MM-DD', () => {
    expect(todayDateString(new Date(2026, 0, 5))).toBe('2026-01-05');
    expect(todayDateString(new Date(2026, 10, 23))).toBe('2026-11-23');
  });
});

describe('formatFullDate', () => {
  it('formats a readable weekday + month + day', () => {
    expect(formatFullDate(new Date(2026, 7, 10))).toBe('Monday, August 10');
  });
});
