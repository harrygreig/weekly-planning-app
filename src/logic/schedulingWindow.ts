import type { TimeString } from '../types';
import { MIN_REST_HOURS } from './constants';
import { timeToMinutes } from './time';

export interface MinuteRange {
  start: number;
  end: number;
}

/**
 * The window of the day flexible tasks may be scheduled in: from wake time
 * until (wake time + 17h), which leaves the required 7h of rest before the
 * next day's wake time. Each day is scheduled independently, so this
 * assumes a constant wake time across the week and never schedules across
 * midnight.
 */
export function getSchedulingWindow(wakeTime: TimeString): MinuteRange {
  const start = timeToMinutes(wakeTime);
  const end = start + (24 - MIN_REST_HOURS) * 60;
  return { start, end };
}
