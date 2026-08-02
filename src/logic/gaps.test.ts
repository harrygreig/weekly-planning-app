import { describe, expect, it } from 'vitest';
import { findFreeGaps, sumGapMinutes } from './gaps';
import { getSchedulingWindow } from './schedulingWindow';

const window = getSchedulingWindow('07:00'); // { start: 420, end: 1440 }

describe('findFreeGaps', () => {
  it('returns the whole window as one gap when there are no fixed commitments', () => {
    expect(findFreeGaps([], window)).toEqual([{ start: 420, end: 1440, restrictedUntil: 420 }]);
  });

  it('splits around a single fixed commitment and flags the buffer after it', () => {
    const gaps = findFreeGaps([{ start: '09:00', end: '15:30' }], window);
    expect(gaps).toEqual([
      { start: 420, end: 540, restrictedUntil: 420 },
      { start: 930, end: 1440, restrictedUntil: 990 },
    ]);
  });

  it('flags the buffer on both sides of a middle commitment', () => {
    const gaps = findFreeGaps(
      [
        { start: '09:00', end: '15:30' },
        { start: '17:00', end: '18:30' },
      ],
      window,
    );
    expect(gaps).toEqual([
      { start: 420, end: 540, restrictedUntil: 420 },
      { start: 930, end: 1020, restrictedUntil: 990 },
      { start: 1110, end: 1440, restrictedUntil: 1170 },
    ]);
  });

  it('merges overlapping or adjacent commitments before finding gaps', () => {
    const gaps = findFreeGaps(
      [
        { start: '09:00', end: '12:00' },
        { start: '12:00', end: '15:00' },
      ],
      window,
    );
    expect(gaps).toEqual([
      { start: 420, end: 540, restrictedUntil: 420 },
      { start: 900, end: 1440, restrictedUntil: 960 },
    ]);
  });

  it('clips commitments that fall partly outside the scheduling window', () => {
    const gaps = findFreeGaps([{ start: '06:00', end: '08:00' }], window);
    expect(gaps).toEqual([{ start: 480, end: 1440, restrictedUntil: 540 }]);
  });
});

describe('sumGapMinutes', () => {
  it('adds up the length of every gap', () => {
    expect(
      sumGapMinutes([
        { start: 0, end: 30, restrictedUntil: 0 },
        { start: 60, end: 100, restrictedUntil: 60 },
      ]),
    ).toBe(70);
  });
});
