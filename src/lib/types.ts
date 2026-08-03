export interface CommitmentRow {
  id: string;
  name: string;
  day: string;
  start: string;
  end: string;
  category: string;
}

export interface TaskRow {
  id: string;
  name: string;
  category: string;
  duration_minutes: number;
  frequency: string | number;
  preferred_window: string;
  priority: number;
  flexible: boolean | null;
}
