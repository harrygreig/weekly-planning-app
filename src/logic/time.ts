import type { TimeString } from '../types';

/** Converts "HH:MM" to minutes since midnight. */
export function timeToMinutes(time: TimeString): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Converts minutes since midnight back to "HH:MM". */
export function minutesToTime(totalMinutes: number): TimeString {
  const hours = Math.floor(totalMinutes / 60) % 24;
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}
