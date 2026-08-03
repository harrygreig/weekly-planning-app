import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';
import type { CommitmentRow, TaskRow } from './types';
import type { DayOfWeek, FixedCategory, FixedCommitment, FlexibleCategory, FlexibleTask, PreferredWindow, Priority } from '../types';

function rowToCommitment(row: CommitmentRow): FixedCommitment {
  return {
    id: row.id,
    name: row.name,
    day: row.day as DayOfWeek,
    start: row.start,
    end: row.end,
    category: row.category as FixedCategory,
  };
}

function commitmentToRow(c: FixedCommitment): Omit<CommitmentRow, 'id'> {
  return { name: c.name, day: c.day, start: c.start, end: c.end, category: c.category };
}

function rowToTask(row: TaskRow): FlexibleTask {
  return {
    id: row.id,
    name: row.name,
    category: row.category as FlexibleCategory,
    durationMinutes: row.duration_minutes,
    frequency: typeof row.frequency === 'number' ? row.frequency : 'daily',
    preferredWindow: row.preferred_window as PreferredWindow,
    priority: row.priority as Priority,
    flexible: row.flexible ?? false,
  };
}

function taskToRow(t: FlexibleTask): Omit<TaskRow, 'id'> {
  return {
    name: t.name,
    category: t.category,
    duration_minutes: t.durationMinutes,
    frequency: t.frequency,
    preferred_window: t.preferredWindow,
    priority: t.priority,
    flexible: t.flexible ?? false,
  };
}

export function usePlannerData() {
  const [commitments, setCommitments] = useState<FixedCommitment[]>([]);
  const [tasks, setTasks] = useState<FlexibleTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [commitmentRes, taskRes] = await Promise.all([
        supabase.from('commitments').select('*').order('created_at'),
        supabase.from('tasks').select('*').order('created_at'),
      ]);

      if (cancelled) return;

      if (commitmentRes.error || taskRes.error) {
        setError(commitmentRes.error?.message ?? taskRes.error?.message ?? 'Failed to load data');
        setLoading(false);
        return;
      }

      setCommitments((commitmentRes.data as CommitmentRow[]).map(rowToCommitment));
      setTasks((taskRes.data as TaskRow[]).map(rowToTask));
      setLoading(false);
    }

    load();
    return () => { cancelled = true; };
  }, []);

  const saveCommitment = useCallback(async (c: FixedCommitment) => {
    const { error: err } = await supabase
      .from('commitments')
      .upsert({ id: c.id, ...commitmentToRow(c) });
    if (err) { setError(err.message); return; }
    setCommitments((prev) => {
      const exists = prev.some((x) => x.id === c.id);
      return exists ? prev.map((x) => (x.id === c.id ? c : x)) : [...prev, c];
    });
  }, []);

  const deleteCommitment = useCallback(async (id: string) => {
    const { error: err } = await supabase.from('commitments').delete().eq('id', id);
    if (err) { setError(err.message); return; }
    setCommitments((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const saveTask = useCallback(async (t: FlexibleTask) => {
    const { error: err } = await supabase
      .from('tasks')
      .upsert({ id: t.id, ...taskToRow(t) });
    if (err) { setError(err.message); return; }
    setTasks((prev) => {
      const exists = prev.some((x) => x.id === t.id);
      return exists ? prev.map((x) => (x.id === t.id ? t : x)) : [...prev, t];
    });
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    const { error: err } = await supabase.from('tasks').delete().eq('id', id);
    if (err) { setError(err.message); return; }
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    commitments,
    tasks,
    loading,
    error,
    saveCommitment,
    deleteCommitment,
    saveTask,
    deleteTask,
  };
}
