import { describe, expect, it } from 'vitest';
import { exampleWeekInput } from '../data/exampleWeek';
import type { DayOfWeek, FixedCommitment, FlexibleTask, WeekInput } from '../types';
import { timeToMinutes } from './time';
import { scheduleWeek, type ScheduleOptions } from './scheduleWeek';

describe('scheduleWeek - smoke test', () => {
  it('runs on the example week without throwing and keeps blocks sorted', () => {
    const { week } = scheduleWeek(exampleWeekInput);
    expect(week).toHaveLength(7);
    for (const day of week) {
      const starts = day.blocks.map((b) => timeToMinutes(b.start));
      expect(starts).toEqual([...starts].sort((a, b) => a - b));
    }
  });

  it('always includes every fixed commitment unchanged', () => {
    const { week } = scheduleWeek(exampleWeekInput);
    const monday = week.find((d) => d.day === 'Monday')!;
    expect(monday.blocks).toContainEqual(
      expect.objectContaining({ name: 'School', start: '09:00', end: '15:30', source: 'fixed' }),
    );
  });
});

describe('scheduleWeek - conflict flagging', () => {
  it('flags a shortfall and names the commitment compressing the window', () => {
    const fixedCommitments: FixedCommitment[] = [
      { id: 'school', name: 'School', days: ['Monday'], start: '07:00', end: '16:00', category: 'school' },
      { id: 'work', name: 'Work', days: ['Monday'], start: '16:30', end: '23:30', category: 'work' },
    ];
    const flexibleTasks: FlexibleTask[] = [
      {
        id: 'study',
        name: 'Study',
        category: 'study',
        durationMinutes: 120,
        frequency: 'daily',
        preferredWindow: 'evening',
        priority: 1,
      },
    ];
    const input: WeekInput = { fixedCommitments, flexibleTasks };

    const { conflicts, week } = scheduleWeek(input);
    const mondayConflict = conflicts.find((c) => c.day === 'Monday' && c.taskId === 'study');

    expect(mondayConflict).toBeDefined();
    expect(mondayConflict!.shortfallMinutes).toBe(120);
    expect(mondayConflict!.message).toContain('only 0 min of Study fits');
    expect(mondayConflict!.message).toContain('120 min short of target');
    expect(mondayConflict!.message).toContain('Work is compressing the evening');

    const monday = week.find((d) => d.day === 'Monday')!;
    expect(monday.blocks.some((b) => b.name === 'Study')).toBe(false);
  });

  it('does not flag days where the task fits fine', () => {
    const { conflicts } = scheduleWeek(exampleWeekInput);
    const sundayConflicts = conflicts.filter((c) => c.day === 'Sunday');
    expect(sundayConflicts).toEqual([]);
  });
});

describe('scheduleWeek - priority order', () => {
  it('gives the only available slot to the higher-priority task first', () => {
    const fixedCommitments: FixedCommitment[] = [
      {
        id: 'morning-block',
        name: 'Morning block',
        days: ['Monday'],
        start: '07:00',
        end: '17:00',
        category: 'other',
      },
      { id: 'late-block', name: 'Late block', days: ['Monday'], start: '18:30', end: '23:00', category: 'other' },
    ];
    const makeTask = (id: string, priority: number): FlexibleTask => ({
      id,
      name: id,
      category: 'study',
      durationMinutes: 60,
      frequency: 'daily',
      preferredWindow: 'evening',
      priority: priority as FlexibleTask['priority'],
    });
    const input: WeekInput = {
      fixedCommitments,
      flexibleTasks: [makeTask('high-priority', 1), makeTask('low-priority', 2)],
    };

    const { conflicts } = scheduleWeek(input);
    const highConflict = conflicts.find((c) => c.day === 'Monday' && c.taskId === 'high-priority');
    const lowConflict = conflicts.find((c) => c.day === 'Monday' && c.taskId === 'low-priority');

    expect(highConflict!.shortfallMinutes).toBe(30);
    expect(lowConflict!.shortfallMinutes).toBe(60);
  });
});

describe('scheduleWeek - task frequency', () => {
  it('schedules a daily task every day of the week', () => {
    const input: WeekInput = {
      fixedCommitments: [],
      flexibleTasks: [
        {
          id: 'wind-down',
          name: 'Wind-down',
          category: 'wind-down',
          durationMinutes: 30,
          frequency: 'daily',
          preferredWindow: 'evening',
          priority: 1,
        },
      ],
    };
    const { week } = scheduleWeek(input);
    for (const day of week) {
      expect(day.blocks.some((b) => b.name === 'Wind-down')).toBe(true);
    }
  });

  it('assigns an N-times-per-week task to the N highest-capacity days', () => {
    const busy = (day: DayOfWeek): FixedCommitment => ({
      id: `busy-${day}`,
      name: 'Busy',
      days: [day],
      start: '07:00',
      end: '23:00',
      category: 'other',
    });
    const input: WeekInput = {
      fixedCommitments: [busy('Monday'), busy('Tuesday')],
      flexibleTasks: [
        {
          id: 'cardio',
          name: 'Cardio',
          category: 'exercise',
          durationMinutes: 45,
          frequency: 3,
          preferredWindow: 'anytime',
          priority: 1,
        },
      ],
    };
    const { week } = scheduleWeek(input);
    const daysWithCardio = week.filter((d) => d.blocks.some((b) => b.name === 'Cardio')).map((d) => d.day);
    expect(daysWithCardio).toEqual(['Wednesday', 'Thursday', 'Friday']);
  });
});

describe('scheduleWeek - Strava integration', () => {
  const cardioTask: FlexibleTask = {
    id: 'cardio',
    name: 'Cardio',
    category: 'exercise',
    durationMinutes: 45,
    frequency: 'daily',
    preferredWindow: 'anytime',
    priority: 1,
  };

  it('treats a Strava activity as satisfying that day\'s exercise task instead of scheduling a duplicate', () => {
    const input: WeekInput = { fixedCommitments: [], flexibleTasks: [cardioTask] };
    const stravaActivitiesByDay = new Map([
      ['Monday', [{ id: 'strava-1', name: 'Morning Run', start: '07:00', end: '07:45' }]],
    ]) as ScheduleOptions['stravaActivitiesByDay'];

    const { week, conflicts } = scheduleWeek(input, { stravaActivitiesByDay });
    const monday = week.find((d) => d.day === 'Monday')!;

    expect(monday.blocks).toContainEqual(
      expect.objectContaining({ name: 'Morning Run', source: 'strava', category: 'exercise' }),
    );
    // Only the real Strava activity should represent exercise that day - no separately-scheduled "Cardio" block.
    expect(monday.blocks.filter((b) => b.category === 'exercise')).toHaveLength(1);
    expect(conflicts.some((c) => c.day === 'Monday' && c.taskId === 'cardio')).toBe(false);

    // Days with no Strava activity still get Cardio scheduled normally.
    const tuesday = week.find((d) => d.day === 'Tuesday')!;
    expect(tuesday.blocks.some((b) => b.name === 'Cardio' && b.source === 'flexible')).toBe(true);
  });

  it('keeps other tasks from overlapping a Strava activity, buffer included', () => {
    const studyTask: FlexibleTask = {
      id: 'study',
      name: 'Study',
      category: 'study',
      durationMinutes: 60,
      frequency: 'daily',
      preferredWindow: 'anytime',
      priority: 1,
    };
    const input: WeekInput = { fixedCommitments: [], flexibleTasks: [studyTask] };
    const stravaActivitiesByDay = new Map([
      ['Monday', [{ id: 'strava-1', name: 'Morning Run', start: '07:00', end: '07:45' }]],
    ]) as ScheduleOptions['stravaActivitiesByDay'];

    const { week } = scheduleWeek(input, { stravaActivitiesByDay });
    const monday = week.find((d) => d.day === 'Monday')!;
    const study = monday.blocks.find((b) => b.name === 'Study')!;

    // The run ends at 07:45; a non-flexible task must respect the same 60-minute buffer as a fixed commitment.
    expect(timeToMinutes(study.start)).toBeGreaterThanOrEqual(timeToMinutes('08:45'));
  });
});
