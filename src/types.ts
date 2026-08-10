export const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

export type DayOfWeek = (typeof DAYS_OF_WEEK)[number];

/** "HH:MM" 24-hour clock, e.g. "09:00" or "17:30". */
export type TimeString = string;

export type FixedCategory = 'school' | 'work' | 'sport' | 'other';

export type FlexibleCategory =
  | 'study'
  | 'exercise'
  | 'meal'
  | 'social'
  | 'wind-down';

export type BlockCategory = FixedCategory | FlexibleCategory;

/** Named windows of the day a flexible task can prefer, mapped to minute ranges by the scheduler. */
export type PreferredWindow =
  | 'morning'
  | 'afternoon'
  | 'evening'
  | 'after-school'
  | 'anytime';

/** Lower number = higher priority. Used to decide what gets bumped when time is short. */
export type Priority = 1 | 2 | 3 | 4 | 5;

export interface FixedCommitment {
  id: string;
  name: string;
  /** Applies on every day listed here (e.g. School on Mon-Fri is one commitment, not five). Non-empty. */
  days: DayOfWeek[];
  start: TimeString;
  end: TimeString;
  category: FixedCategory;
}

export interface FlexibleTask {
  id: string;
  name: string;
  category: FlexibleCategory;
  /** Length of a single session, in minutes. */
  durationMinutes: number;
  /** How often this task should be scheduled across the week. */
  frequency: 'daily' | number;
  preferredWindow: PreferredWindow;
  priority: Priority;
  /**
   * If true, this task may be scheduled within the normal 60-minute buffer
   * after a fixed commitment ends instead of being pushed later.
   */
  flexible?: boolean;
}

export interface ScheduledBlock {
  id: string;
  name: string;
  category: BlockCategory;
  start: TimeString;
  end: TimeString;
  source: 'fixed' | 'flexible' | 'strava';
}

/** A real Strava activity, already resolved to a single day's local start/end. */
export interface StravaActivityBlock {
  id: string;
  name: string;
  start: TimeString;
  end: TimeString;
}

export interface Day {
  day: DayOfWeek;
  blocks: ScheduledBlock[];
}

export type Week = Day[];

export interface WeekInput {
  fixedCommitments: FixedCommitment[];
  flexibleTasks: FlexibleTask[];
}

/** Raised when a flexible task couldn't get its full target duration on a given day. */
export interface Conflict {
  day: DayOfWeek;
  taskId: string;
  taskName: string;
  shortfallMinutes: number;
  message: string;
}

export interface ScheduleResult {
  week: Week;
  conflicts: Conflict[];
}

export type ChecklistCategory = 'study' | 'general';

/**
 * Unlike everything else in this app, checklist items belong to a real
 * calendar date ("YYYY-MM-DD"), not a recurring weekday slot - the
 * week/schedule is a template, but a checklist is genuinely daily.
 */
export interface ChecklistItem {
  id: string;
  date: string;
  category: ChecklistCategory;
  text: string;
  done: boolean;
}
