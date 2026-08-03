import type { FixedCommitment } from '../types';
import { BUFFER_MINUTES } from './constants';
import type { MinuteRange } from './schedulingWindow';
import { timeToMinutes } from './time';

/**
 * A block of free time within a day's scheduling window.
 * `restrictedUntil` is the absolute minute before which only tasks marked
 * `flexible` may start (see BUFFER_MINUTES) - equal to `start` when there's
 * no restriction. It's anchored to the fixed commitment's end time, not to
 * whatever remains of the gap, so it must survive gap splitting unchanged:
 * a flexible task nibbling the start of a buffered gap must not clear the
 * buffer for whatever gets scheduled after it.
 */
export interface Gap {
  start: number;
  end: number;
  restrictedUntil: number;
}

/** Finds the free gaps in a day's scheduling window, around its fixed commitments. */
export function findFreeGaps(
  fixedCommitments: Pick<FixedCommitment, 'start' | 'end'>[],
  window: MinuteRange,
): Gap[] {
  const sorted = fixedCommitments
    .map((c) => ({ start: timeToMinutes(c.start), end: timeToMinutes(c.end) }))
    .sort((a, b) => a.start - b.start);

  // Merge overlapping/adjacent commitments so gap detection never goes negative.
  const merged: MinuteRange[] = [];
  for (const block of sorted) {
    const last = merged[merged.length - 1];
    if (last && block.start <= last.end) {
      last.end = Math.max(last.end, block.end);
    } else {
      merged.push({ ...block });
    }
  }

  const gaps: Gap[] = [];
  let cursor = window.start;
  let precededByFixed = false;

  for (const block of merged) {
    const start = Math.max(block.start, window.start);
    const end = Math.min(block.end, window.end);
    if (start >= window.end || end <= window.start) continue;

    if (start > cursor) {
      gaps.push({ start: cursor, end: start, restrictedUntil: precededByFixed ? cursor + BUFFER_MINUTES : cursor });
    }
    cursor = Math.max(cursor, end);
    precededByFixed = true;
  }

  if (cursor < window.end) {
    gaps.push({ start: cursor, end: window.end, restrictedUntil: precededByFixed ? cursor + BUFFER_MINUTES : cursor });
  }

  return gaps;
}

export function sumGapMinutes(gaps: Gap[]): number {
  return gaps.reduce((total, gap) => total + (gap.end - gap.start), 0);
}
