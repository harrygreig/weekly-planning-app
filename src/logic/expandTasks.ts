import { DAYS_OF_WEEK, type DayOfWeek, type FixedCommitment, type FlexibleTask } from '../types';
import { findFreeGaps, sumGapMinutes } from './gaps';
import type { MinuteRange } from './schedulingWindow';

/**
 * Decides which day(s) each flexible task applies to. `'daily'` tasks apply
 * every day; a numeric frequency (e.g. 3x/week) is assigned to the N days
 * with the most fixed-commitment-free capacity, spread back into weekday
 * order. Capacity is computed once up front from fixed commitments only -
 * it doesn't account for other flexible tasks competing for the same days,
 * which is a reasonable v1 simplification.
 */
export function expandTaskInstances(
  flexibleTasks: FlexibleTask[],
  fixedByDay: Map<DayOfWeek, FixedCommitment[]>,
  schedulingWindow: MinuteRange,
): Map<DayOfWeek, FlexibleTask[]> {
  const capacityByDay = new Map<DayOfWeek, number>(
    DAYS_OF_WEEK.map((day) => [
      day,
      sumGapMinutes(findFreeGaps(fixedByDay.get(day) ?? [], schedulingWindow)),
    ]),
  );

  const result = new Map<DayOfWeek, FlexibleTask[]>(DAYS_OF_WEEK.map((day) => [day, []]));

  for (const task of flexibleTasks) {
    const days =
      task.frequency === 'daily'
        ? DAYS_OF_WEEK
        : [...DAYS_OF_WEEK]
            .sort((a, b) => capacityByDay.get(b)! - capacityByDay.get(a)!)
            .slice(0, Math.min(task.frequency, DAYS_OF_WEEK.length))
            .sort((a, b) => DAYS_OF_WEEK.indexOf(a) - DAYS_OF_WEEK.indexOf(b));

    for (const day of days) {
      result.get(day)!.push(task);
    }
  }

  return result;
}
