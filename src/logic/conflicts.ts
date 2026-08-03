import type { Conflict, DayOfWeek, FixedCommitment, FlexibleTask } from '../types';
import { getPreferredRange, windowLabel } from './preferredWindows';
import { overlapMinutes } from './rangeMath';
import type { MinuteRange } from './schedulingWindow';
import { timeToMinutes } from './time';

/**
 * Builds a human-readable conflict message, naming whichever fixed
 * commitment overlaps the task's preferred window the most, since that's
 * usually what's actually squeezing the task out.
 */
export function buildConflict(
  day: DayOfWeek,
  task: FlexibleTask,
  shortfallMinutes: number,
  fixedForDay: FixedCommitment[],
  schedulingWindow: MinuteRange,
): Conflict {
  const placedMinutes = task.durationMinutes - shortfallMinutes;
  const preferredRange = getPreferredRange(task.preferredWindow, schedulingWindow);

  let biggestOverlap = 0;
  let compressor: FixedCommitment | null = null;
  for (const commitment of fixedForDay) {
    const range = { start: timeToMinutes(commitment.start), end: timeToMinutes(commitment.end) };
    const overlap = overlapMinutes(range, preferredRange);
    if (overlap > biggestOverlap) {
      biggestOverlap = overlap;
      compressor = commitment;
    }
  }

  const cause = compressor
    ? `${compressor.name} is compressing the ${windowLabel(task.preferredWindow)}`
    : 'not enough free time in the day';

  return {
    day,
    taskId: task.id,
    taskName: task.name,
    shortfallMinutes,
    message: `${day}: only ${placedMinutes} min of ${task.name} fits, ${shortfallMinutes} min short of target — ${cause}`,
  };
}
