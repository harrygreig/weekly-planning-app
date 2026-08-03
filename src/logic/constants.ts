import type { TimeString } from '../types';

/** No non-flexible task may start within this many minutes of a fixed commitment ending. */
export const BUFFER_MINUTES = 60;

/** Minimum gap between the start times of two meal-category blocks on the same day. */
export const MEAL_SPACING_MINUTES = 4 * 60;

/** Minimum rest between the last block of a day and the next day's wake time. */
export const MIN_REST_HOURS = 7;

export const DEFAULT_WAKE_TIME: TimeString = '07:00';
