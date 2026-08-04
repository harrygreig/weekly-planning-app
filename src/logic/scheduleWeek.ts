import {
  DAYS_OF_WEEK,
  type DayOfWeek,
  type FixedCommitment,
  type FlexibleTask,
  type ScheduleResult,
  type ScheduledBlock,
  type StravaActivityBlock,
  type WeekInput,
} from '../types';
import { buildConflict } from './conflicts';
import { DEFAULT_WAKE_TIME } from './constants';
import { expandTaskInstances } from './expandTasks';
import { findFreeGaps } from './gaps';
import { attemptPlace, type PlacedBlock } from './placeTask';
import { getPreferredRange } from './preferredWindows';
import { getSchedulingWindow } from './schedulingWindow';
import { minutesToTime, timeToMinutes } from './time';

export interface ScheduleOptions {
  wakeTime?: string;
  /** Real Strava activities, keyed by the day of the week they fell on. */
  stravaActivitiesByDay?: Map<DayOfWeek, StravaActivityBlock[]>;
}

function groupFixedByDay(fixedCommitments: FixedCommitment[]): Map<DayOfWeek, FixedCommitment[]> {
  const map = new Map<DayOfWeek, FixedCommitment[]>(DAYS_OF_WEEK.map((day) => [day, []]));
  for (const commitment of fixedCommitments) {
    for (const day of commitment.days) {
      map.get(day)!.push(commitment);
    }
  }
  return map;
}

function toFixedBlock(commitment: FixedCommitment): ScheduledBlock {
  return {
    id: commitment.id,
    name: commitment.name,
    category: commitment.category,
    start: commitment.start,
    end: commitment.end,
    source: 'fixed',
  };
}

function toFlexibleBlocks(task: FlexibleTask, placed: PlacedBlock[]): ScheduledBlock[] {
  return placed.map((block, index) => ({
    id: `${task.id}-${index}-${block.start}`,
    name: task.name,
    category: task.category,
    start: minutesToTime(block.start),
    end: minutesToTime(block.end),
    source: 'flexible',
  }));
}

function toStravaBlock(activity: StravaActivityBlock): ScheduledBlock {
  return {
    id: activity.id,
    name: activity.name,
    category: 'exercise',
    start: activity.start,
    end: activity.end,
    source: 'strava',
  };
}

/**
 * Builds the full week: places every fixed commitment, then fits flexible
 * tasks into the remaining gaps (preferred window first, any free time
 * second), respecting priority order, the fixed-commitment buffer, and meal
 * spacing. Returns both the resulting week and any shortfalls found along
 * the way.
 *
 * When a Strava activity is given for a day, it's placed as its own block
 * (occupying gap time like a fixed commitment, buffer included) and any
 * `exercise`-category task is treated as already satisfied that day - it's
 * not scheduled and doesn't count as a conflict.
 */
export function scheduleWeek(input: WeekInput, options: ScheduleOptions = {}): ScheduleResult {
  const schedulingWindow = getSchedulingWindow(options.wakeTime ?? DEFAULT_WAKE_TIME);
  const fixedByDay = groupFixedByDay(input.fixedCommitments);
  const tasksByDay = expandTaskInstances(input.flexibleTasks, fixedByDay, schedulingWindow);

  const week = DAYS_OF_WEEK.map((day) => {
    const fixedForDay = fixedByDay.get(day)!;
    const stravaForDay = options.stravaActivitiesByDay?.get(day) ?? [];
    const tasksForDay = [...tasksByDay.get(day)!].sort((a, b) => a.priority - b.priority);

    let gaps = findFreeGaps([...fixedForDay, ...stravaForDay], schedulingWindow);
    const mealStarts: number[] = [];
    const blocks: ScheduledBlock[] = [...fixedForDay.map(toFixedBlock), ...stravaForDay.map(toStravaBlock)];
    const conflicts: ScheduleResult['conflicts'] = [];

    for (const task of tasksForDay) {
      if (task.category === 'exercise' && stravaForDay.length > 0) {
        continue;
      }

      const preferredRange = getPreferredRange(task.preferredWindow, schedulingWindow);

      const preferredAttempt = attemptPlace(gaps, task, task.durationMinutes, preferredRange, mealStarts);
      gaps = preferredAttempt.gaps;
      let placed = preferredAttempt.blocks;
      let remaining = preferredAttempt.remaining;

      if (remaining > 0) {
        const fallbackAttempt = attemptPlace(gaps, task, remaining, null, mealStarts);
        gaps = fallbackAttempt.gaps;
        placed = [...placed, ...fallbackAttempt.blocks];
        remaining = fallbackAttempt.remaining;
      }

      blocks.push(...toFlexibleBlocks(task, placed));

      if (remaining > 0) {
        conflicts.push(buildConflict(day, task, remaining, fixedForDay, schedulingWindow));
      }
    }

    blocks.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    return { day, blocks, conflicts };
  });

  return {
    week: week.map(({ day, blocks }) => ({ day, blocks })),
    conflicts: week.flatMap((day) => day.conflicts),
  };
}
