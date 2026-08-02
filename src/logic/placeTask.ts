import type { FlexibleTask } from '../types';
import { MEAL_SPACING_MINUTES } from './constants';
import type { Gap } from './gaps';
import type { MinuteRange } from './schedulingWindow';

export interface PlacedBlock {
  start: number;
  end: number;
}

export interface PlacementResult {
  blocks: PlacedBlock[];
  gaps: Gap[];
  remaining: number;
}

/** Pushes a meal start later, if needed, until it's spaced from every other meal that day. */
function resolveMealStart(candidate: number, existingMealStarts: number[]): number {
  let start = candidate;
  let adjusted = true;
  while (adjusted) {
    adjusted = false;
    for (const other of existingMealStarts) {
      if (Math.abs(start - other) < MEAL_SPACING_MINUTES) {
        start = other + MEAL_SPACING_MINUTES;
        adjusted = true;
      }
    }
  }
  return start;
}

/**
 * Greedily places up to `remaining` minutes of `task` into `gaps`, earliest
 * gap first. When `rangeFilter` is given, only the portion of each gap
 * inside that range is considered (used to try a task's preferred window
 * before falling back to the whole day). Mutates `existingMealStarts` as
 * meal-category blocks are placed so later calls keep the spacing rule.
 */
export function attemptPlace(
  gaps: Gap[],
  task: FlexibleTask,
  remaining: number,
  rangeFilter: MinuteRange | null,
  existingMealStarts: number[],
): PlacementResult {
  let workingGaps = [...gaps];
  const blocks: PlacedBlock[] = [];
  let left = remaining;
  let i = 0;

  while (i < workingGaps.length && left > 0) {
    const gap = workingGaps[i];
    const effectiveStart = task.flexible ? gap.start : Math.max(gap.start, gap.restrictedUntil);

    let usableStart = effectiveStart;
    let usableEnd = gap.end;
    if (rangeFilter) {
      usableStart = Math.max(usableStart, rangeFilter.start);
      usableEnd = Math.min(usableEnd, rangeFilter.end);
    }

    if (usableEnd <= usableStart) {
      i += 1;
      continue;
    }

    const candidateStart = task.category === 'meal' ? resolveMealStart(usableStart, existingMealStarts) : usableStart;

    if (candidateStart >= usableEnd) {
      i += 1;
      continue;
    }

    const take = Math.min(left, usableEnd - candidateStart);
    const blockStart = candidateStart;
    const blockEnd = candidateStart + take;

    blocks.push({ start: blockStart, end: blockEnd });
    left -= take;
    if (task.category === 'meal') existingMealStarts.push(blockStart);

    const replacement: Gap[] = [];
    if (blockStart > gap.start) {
      replacement.push({ start: gap.start, end: blockStart, restrictedUntil: gap.restrictedUntil });
    }
    if (blockEnd < gap.end) {
      replacement.push({ start: blockEnd, end: gap.end, restrictedUntil: gap.restrictedUntil });
    }
    workingGaps = [...workingGaps.slice(0, i), ...replacement, ...workingGaps.slice(i + 1)];
    i += 1;
  }

  return { blocks, gaps: workingGaps, remaining: left };
}
