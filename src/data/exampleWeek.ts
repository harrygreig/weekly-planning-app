import type { FixedCommitment, FlexibleTask, WeekInput } from '../types';

/**
 * A representative week: school Mon-Fri, a Saturday work shift, evening
 * soccer twice a week, plus the flexible tasks that need to be fit around
 * them. Used to exercise the data model before the scheduling logic exists.
 */
const fixedCommitments: FixedCommitment[] = [
  {
    id: 'school',
    name: 'School',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    start: '09:00',
    end: '15:30',
    category: 'school',
  },
  {
    id: 'soccer',
    name: 'Soccer practice',
    days: ['Tuesday', 'Thursday'],
    start: '17:00',
    end: '18:30',
    category: 'sport',
  },
  {
    id: 'work-sat',
    name: 'Weekend job',
    days: ['Saturday'],
    start: '10:00',
    end: '16:00',
    category: 'work',
  },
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
  {
    id: 'cardio',
    name: 'Cardio',
    category: 'exercise',
    durationMinutes: 45,
    frequency: 3,
    preferredWindow: 'afternoon',
    priority: 2,
  },
  {
    id: 'breakfast',
    name: 'Breakfast',
    category: 'meal',
    durationMinutes: 30,
    frequency: 'daily',
    preferredWindow: 'morning',
    priority: 1,
    flexible: true,
  },
  {
    id: 'lunch',
    name: 'Lunch',
    category: 'meal',
    durationMinutes: 30,
    frequency: 'daily',
    preferredWindow: 'afternoon',
    priority: 1,
    flexible: true,
  },
  {
    id: 'dinner',
    name: 'Dinner',
    category: 'meal',
    durationMinutes: 45,
    frequency: 'daily',
    preferredWindow: 'evening',
    priority: 1,
  },
  {
    id: 'wind-down',
    name: 'Wind-down',
    category: 'wind-down',
    durationMinutes: 30,
    frequency: 'daily',
    preferredWindow: 'evening',
    priority: 3,
  },
  {
    id: 'social',
    name: 'Friends',
    category: 'social',
    durationMinutes: 120,
    frequency: 1,
    preferredWindow: 'evening',
    priority: 4,
  },
];

export const exampleWeekInput: WeekInput = {
  fixedCommitments,
  flexibleTasks,
};
