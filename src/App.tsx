import { useMemo, useState } from 'react';
import './App.css';
import type { FixedCommitment, FlexibleTask, ScheduleResult } from './types';
import { CommitmentForm } from './components/CommitmentForm';
import { CommitmentList } from './components/CommitmentList';
import { ConflictList } from './components/ConflictList';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { WeekView } from './components/WeekView';
import { DEFAULT_WAKE_TIME } from './logic/constants';
import { getSchedulingWindow } from './logic/schedulingWindow';
import { scheduleWeek } from './logic/scheduleWeek';
import { usePlannerData } from './lib/usePlannerData';

export default function App() {
  const { commitments, tasks, loading, error, saveCommitment, deleteCommitment, saveTask, deleteTask } = usePlannerData();
  const [wakeTime, setWakeTime] = useState(DEFAULT_WAKE_TIME);

  const schedule: ScheduleResult = useMemo(
    () => scheduleWeek({ fixedCommitments: commitments, flexibleTasks: tasks }, { wakeTime }),
    [commitments, tasks, wakeTime],
  );

  const [commitmentDraft, setCommitmentDraft] = useState<FixedCommitment | 'new' | null>(null);
  const [taskDraft, setTaskDraft] = useState<FlexibleTask | 'new' | null>(null);

  function handleSaveCommitment(commitment: FixedCommitment) {
    saveCommitment(commitment);
    setCommitmentDraft(null);
  }

  function handleDeleteCommitment(id: string) {
    if (!confirm('Delete this fixed commitment?')) return;
    deleteCommitment(id);
  }

  function handleSaveTask(task: FlexibleTask) {
    saveTask(task);
    setTaskDraft(null);
  }

  function handleDeleteTask(id: string) {
    if (!confirm('Delete this flexible task?')) return;
    deleteTask(id);
  }

  if (loading) {
    return (
      <div className="app">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading your week...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="app-header-left">
          <h1>Weekly Planner</h1>
          <p className="app-subtitle">Fit your commitments and tasks into a balanced week</p>
        </div>
        <div className="app-header-controls">
          <label className="wake-control">
            <span>Wake time</span>
            <input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
          </label>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <div className="app-body">
        <div className="sidebar">
          <section className="panel">
            <div className="panel-header">
              <h2>Fixed commitments</h2>
              {commitmentDraft === null && (
                <button type="button" className="btn-add" onClick={() => setCommitmentDraft('new')}>
                  + Add
                </button>
              )}
            </div>
            <CommitmentList
              commitments={commitments}
              onEdit={(commitment) => setCommitmentDraft(commitment)}
              onDelete={handleDeleteCommitment}
            />
            {commitmentDraft !== null && (
              <CommitmentForm
                initial={commitmentDraft === 'new' ? null : commitmentDraft}
                onSave={handleSaveCommitment}
                onCancel={() => setCommitmentDraft(null)}
              />
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Flexible tasks</h2>
              {taskDraft === null && (
                <button type="button" className="btn-add" onClick={() => setTaskDraft('new')}>
                  + Add
                </button>
              )}
            </div>
            <TaskList tasks={tasks} onEdit={(task) => setTaskDraft(task)} onDelete={handleDeleteTask} />
            {taskDraft !== null && (
              <TaskForm
                initial={taskDraft === 'new' ? null : taskDraft}
                onSave={handleSaveTask}
                onCancel={() => setTaskDraft(null)}
              />
            )}
          </section>

          <section className="panel">
            <h2>Conflicts</h2>
            <ConflictList conflicts={schedule.conflicts} />
          </section>
        </div>

        <section className="panel week-panel">
          <WeekView week={schedule.week} schedulingWindow={getSchedulingWindow(wakeTime)} />
        </section>
      </div>
    </div>
  );
}
