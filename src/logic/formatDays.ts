import { DAYS_OF_WEEK, type DayOfWeek } from '../types';

const WEEKDAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const WEEKEND: DayOfWeek[] = ['Saturday', 'Sunday'];

function sameSet(a: DayOfWeek[], b: DayOfWeek[]): boolean {
  return a.length === b.length && b.every((day) => a.includes(day));
}

/** Formats a set of days for display, e.g. "Every day", "Weekdays", or "Tue, Thu". */
export function formatDays(days: DayOfWeek[]): string {
  const sorted = [...days].sort((a, b) => DAYS_OF_WEEK.indexOf(a) - DAYS_OF_WEEK.indexOf(b));
  if (sameSet(sorted, [...DAYS_OF_WEEK])) return 'Every day';
  if (sameSet(sorted, WEEKDAYS)) return 'Weekdays';
  if (sameSet(sorted, WEEKEND)) return 'Weekends';
  return sorted.map((day) => day.slice(0, 3)).join(', ');
}

/** The earliest day in the set, by weekday order - used for sorting commitments. */
export function earliestDayIndex(days: DayOfWeek[]): number {
  return Math.min(...days.map((day) => DAYS_OF_WEEK.indexOf(day)));
}
