import type { ChecklistItem, FixedCommitment, FlexibleTask, ScheduleResult, TimeString } from '../types';

const STORAGE_KEY = 'weekly-planner:v1';

export interface PersistedState {
  fixedCommitments: FixedCommitment[];
  flexibleTasks: FlexibleTask[];
  wakeTime: TimeString;
  schedule: ScheduleResult;
  checklistItems: ChecklistItem[];
}

function isPersistedState(value: unknown): value is PersistedState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    Array.isArray(v.fixedCommitments) &&
    Array.isArray(v.flexibleTasks) &&
    typeof v.wakeTime === 'string' &&
    !!v.schedule &&
    typeof v.schedule === 'object' &&
    Array.isArray(v.checklistItems)
  );
}

/**
 * Commitments saved before `days: DayOfWeek[]` replaced the single `day`
 * field are upgraded in place rather than discarded, so switching to
 * multi-day commitments doesn't wipe out anyone's existing localStorage data.
 */
function migrateFixedCommitment(raw: unknown): FixedCommitment | null {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Record<string, unknown>;
  if (Array.isArray(v.days) && v.days.length > 0) return v as unknown as FixedCommitment;
  if (typeof v.day === 'string') return { ...v, days: [v.day] } as unknown as FixedCommitment;
  return null;
}

/** Returns null if nothing is saved yet, or if what's saved doesn't look like our shape (corrupted, or from a future schema version). */
export function loadPersistedState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (Array.isArray(parsed.fixedCommitments)) {
      parsed.fixedCommitments = parsed.fixedCommitments
        .map(migrateFixedCommitment)
        .filter((c: FixedCommitment | null): c is FixedCommitment => c !== null);
    }
    // Saved before checklists existed - default to empty rather than treating the whole blob as invalid.
    if (!Array.isArray(parsed.checklistItems)) {
      parsed.checklistItems = [];
    }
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
