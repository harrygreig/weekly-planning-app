import type { FixedCommitment, FlexibleTask, ScheduleResult, TimeString } from '../types';

const STORAGE_KEY = 'weekly-planner:v1';

export interface PersistedState {
  fixedCommitments: FixedCommitment[];
  flexibleTasks: FlexibleTask[];
  wakeTime: TimeString;
  schedule: ScheduleResult;
}

function isPersistedState(value: unknown): value is PersistedState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.fixedCommitments) &&
    Array.isArray(v.flexibleTasks) &&
    typeof v.wakeTime === 'string' &&
    !!v.schedule &&
    typeof v.schedule === 'object'
  );
}

/** Returns null if nothing is saved yet, or if what's saved doesn't look like our shape (corrupted, or from a future schema version). */
export function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return isPersistedState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function savePersistedState(state: PersistedState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable (private browsing, quota exceeded, etc.) - the app still works in-memory.
  }
}
