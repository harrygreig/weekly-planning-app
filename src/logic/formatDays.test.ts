import { describe, expect, it } from 'vitest';
import { earliestDayIndex, formatDays } from './formatDays';

describe('formatDays', () => {
  it('recognizes every day', () => {
    expect(formatDays(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'])).toBe(
      'Every day',
    );
  });

  it('recognizes weekdays regardless of input order', () => {
    expect(formatDays(['Friday', 'Monday', 'Wednesday', 'Tuesday', 'Thursday'])).toBe('Weekdays');
  });

  it('recognizes weekends', () => {
    expect(formatDays(['Sunday', 'Saturday'])).toBe('Weekends');
  });

  it('lists an arbitrary set of days in weekday order, abbreviated', () => {
    expect(formatDays(['Thursday', 'Tuesday'])).toBe('Tue, Thu');
  });

  it('handles a single day', () => {
    expect(formatDays(['Saturday'])).toBe('Sat');
  });
});

describe('earliestDayIndex', () => {
  it('returns the index of the earliest day in weekday order', () => {
    expect(earliestDayIndex(['Thursday', 'Tuesday', 'Friday'])).toBe(1);
  });
});
