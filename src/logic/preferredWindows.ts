import type { PreferredWindow, TimeString } from '../types';
import type { MinuteRange } from './schedulingWindow';
import { timeToMinutes } from './time';

/**
 * Fixed clock ranges for named windows. "after-school" is a flat 15:00-18:00
 * default rather than being derived from each day's actual school
 * commitment - a v1 simplification worth revisiting once real usage shows
 * whether it needs to track the actual commitment end time.
 */
const WINDOW_RANGES: Record<Exclude<PreferredWindow, 'anytime'>, { start: TimeString; end: TimeString }> = {
  morning: { start: '06:00', end: '12:00' },
  afternoon: { start: '12:00', end: '17:00' },
  evening: { start: '17:00', end: '22:00' },
  'after-school': { start: '15:00', end: '18:00' },
};

/** Resolves a preferred window to minutes, clipped to the day's scheduling window. */
export function getPreferredRange(window: PreferredWindow, schedulingWindow: MinuteRange): MinuteRange {
  if (window === 'anytime') return schedulingWindow;

  const range = WINDOW_RANGES[window];
  const start = Math.max(timeToMinutes(range.start), schedulingWindow.start);
  const end = Math.min(timeToMinutes(range.end), schedulingWindow.end);
  return end > start ? { start, end } : { start: schedulingWindow.start, end: schedulingWindow.start };
}

export function windowLabel(window: PreferredWindow): string {
  return window === 'after-school' ? 'after-school window' : window;
}
