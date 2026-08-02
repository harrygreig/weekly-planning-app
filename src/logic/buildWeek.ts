import { DAYS_OF_WEEK, type Day, type FixedCommitment, type Week } from '../types';
import { timeToMinutes } from './time';

/**
 * Seeds a Week with each day's fixed commitments placed as blocks, sorted
 * chronologically. Flexible tasks aren't fit in yet - that's the scheduler
 * built in stage 2. This exists so the data model can be exercised end to
 * end before any fitting logic is written.
 */
export function buildWeekSkeleton(fixedCommitments: FixedCommitment[]): Week {
  return DAYS_OF_WEEK.map((day): Day => {
    const blocks = fixedCommitments
      .filter((commitment) => commitment.day === day)
      .map((commitment) => ({
        id: commitment.id,
        name: commitment.name,
        category: commitment.category,
        start: commitment.start,
        end: commitment.end,
        source: 'fixed' as const,
      }))
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    return { day, blocks };
  });
}
