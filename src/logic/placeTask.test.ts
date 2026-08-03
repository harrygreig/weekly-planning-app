import { describe, expect, it } from 'vitest';
import type { FlexibleTask } from '../types';
import { attemptPlace } from './placeTask';

const baseTask: FlexibleTask = {
  id: 'task',
  name: 'Task',
  category: 'study',
  durationMinutes: 60,
  frequency: 'daily',
  preferredWindow: 'anytime',
  priority: 1,
};

describe('attemptPlace - fixed-commitment buffer', () => {
  // A 90-minute gap that immediately follows a fixed commitment ending at 15:30 (restricted until 16:30).
  const gapAfterFixedCommitment = [{ start: 930, end: 1020, restrictedUntil: 990 }];

  it('keeps a non-flexible task out of the 60-minute buffer', () => {
    const result = attemptPlace(gapAfterFixedCommitment, baseTask, 60, null, []);
    expect(result.blocks).toEqual([{ start: 990, end: 1020 }]);
    expect(result.remaining).toBe(30);
  });

  it('lets a task marked flexible use the buffer', () => {
    const flexibleTask: FlexibleTask = { ...baseTask, flexible: true };
    const result = attemptPlace(gapAfterFixedCommitment, flexibleTask, 60, null, []);
    expect(result.blocks).toEqual([{ start: 930, end: 990 }]);
    expect(result.remaining).toBe(0);
  });

  it('keeps the buffer in force for a later non-flexible task even after a flexible task uses part of the gap', () => {
    // A flexible 15-minute task takes the very start of the gap (inside the buffer)...
    const flexibleTask: FlexibleTask = { ...baseTask, flexible: true, durationMinutes: 15 };
    const first = attemptPlace(gapAfterFixedCommitment, flexibleTask, 15, null, []);
    expect(first.blocks).toEqual([{ start: 930, end: 945 }]);

    // ...but a non-flexible task placed afterward must still respect the original buffer boundary (990),
    // not treat the leftover gap as unrestricted just because something already used part of it.
    const second = attemptPlace(first.gaps, baseTask, 60, null, []);
    expect(second.blocks).toEqual([{ start: 990, end: 1020 }]);
    expect(second.remaining).toBe(30);
  });
});

describe('attemptPlace - meal spacing', () => {
  it('keeps meal starts at least 4 hours apart within one open gap', () => {
    const meal: FlexibleTask = { ...baseTask, category: 'meal', durationMinutes: 30 };
    const mealStarts: number[] = [];
    let gaps = [{ start: 0, end: 1440, restrictedUntil: 0 }];

    const breakfast = attemptPlace(gaps, meal, meal.durationMinutes, null, mealStarts);
    gaps = breakfast.gaps;
    const lunch = attemptPlace(gaps, meal, meal.durationMinutes, null, mealStarts);
    gaps = lunch.gaps;
    const dinner = attemptPlace(gaps, meal, meal.durationMinutes, null, mealStarts);

    const starts = [...breakfast.blocks, ...lunch.blocks, ...dinner.blocks].map((b) => b.start);
    expect(starts).toEqual([0, 240, 480]);
    for (let i = 1; i < starts.length; i++) {
      expect(starts[i] - starts[i - 1]).toBeGreaterThanOrEqual(240);
    }
  });
});
