import { CommitmentForm } from '../components/CommitmentForm';
import { CommitmentList } from '../components/CommitmentList';
import { ConflictList } from '../components/ConflictList';
import { PageHeader } from '../components/PageHeader';
import { StravaConnect } from '../components/StravaConnect';
import { TaskForm } from '../components/TaskForm';
import { TaskList } from '../components/TaskList';
import { WeekView } from '../components/WeekView';
import type { useStrava } from '../hooks/useStrava';
import { getSchedulingWindow } from '../logic/schedulingWindow';
import type { FixedCommitment, FlexibleTask, ScheduleResult, TimeString } from '../types';
import type { Page } from './types';

interface DailyPlannerPageProps {
  onNavigate: (page: Page) => void;
  fixedCommitments: FixedCommitment[];
  flexibleTasks: FlexibleTask[];
  wakeTime: TimeString;
  onWakeTimeChange: (time: TimeString) => void;
  schedule: ScheduleResult;
  isDirty: boolean;
  isRegenerating: boolean;
  onRegenerate: () => void;
  commitmentDraft: FixedCommitment | 'new' | null;
  onCommitmentDraftChange: (draft: FixedCommitment | 'new' | null) => void;
  onSaveCommitment: (commitment: FixedCommitment) => void;
  onDeleteCommitment: (id: string) => void;
  taskDraft: FlexibleTask | 'new' | null;
  onTaskDraftChange: (draft: FlexibleTask | 'new' | null) => void;
  onSaveTask: (task: FlexibleTask) => void;
  onDeleteTask: (id: string) => void;
  strava: ReturnType<typeof useStrava>;
}

export function DailyPlannerPage({
  onNavigate,
  fixedCommitments,
  flexibleTasks,
  wakeTime,
  onWakeTimeChange,
  schedule,
  isDirty,
  isRegenerating,
  onRegenerate,
  commitmentDraft,
  onCommitmentDraftChange,
  onSaveCommitment,
  onDeleteCommitment,
  taskDraft,
  onTaskDraftChange,
  onSaveTask,
  onDeleteTask,
  strava,
}: DailyPlannerPageProps) {
  return (
    <div className="page">
      <PageHeader title="Daily Planner" onNavigate={onNavigate}>
        <StravaConnect
          configured={strava.configured}
          status={strava.status}
          athlete={strava.athlete}
          error={strava.error}
          onConnect={strava.connect}
          onDisconnect={strava.disconnect}
        />
        <label>
          Wake time
          <input type="time" value={wakeTime} onChange={(e) => onWakeTimeChange(e.target.value)} />
        </label>
        {isDirty && <span className="dirty-note">Unsaved changes — regenerate to apply</span>}
        <button type="button" className="regenerate-button" onClick={onRegenerate} disabled={isRegenerating}>
          {isRegenerating ? 'Regenerating…' : 'Regenerate week'}
        </button>
      </PageHeader>

      <div className="app-body">
        <div className="sidebar">
          <section className="panel">
            <div className="panel-header">
              <h2>Fixed commitments</h2>
              {commitmentDraft === null && (
                <button type="button" onClick={() => onCommitmentDraftChange('new')}>
                  Add
                </button>
              )}
            </div>
            <CommitmentList
              commitments={fixedCommitments}
              onEdit={(commitment) => onCommitmentDraftChange(commitment)}
              onDelete={onDeleteCommitment}
            />
            {commitmentDraft !== null && (
              <CommitmentForm
                initial={commitmentDraft === 'new' ? null : commitmentDraft}
                onSave={onSaveCommitment}
                onCancel={() => onCommitmentDraftChange(null)}
              />
            )}
          </section>

          <section className="panel">
            <div className="panel-header">
              <h2>Flexible tasks</h2>
              {taskDraft === null && (
                <button type="button" onClick={() => onTaskDraftChange('new')}>
                  Add
                </button>
              )}
            </div>
            <TaskList tasks={flexibleTasks} onEdit={(task) => onTaskDraftChange(task)} onDelete={onDeleteTask} />
            {taskDraft !== null && (
              <TaskForm
                initial={taskDraft === 'new' ? null : taskDraft}
                onSave={onSaveTask}
                onCancel={() => onTaskDraftChange(null)}
              />
            )}
          </section>

          <section className="panel">
            <h2>Conflicts</h2>
            <ConflictList conflicts={schedule.conflicts} />
          </section>
        </div>

        <section className="panel">
          <WeekView week={schedule.week} schedulingWindow={getSchedulingWindow(wakeTime)} />
        </section>
      </div>
    </div>
  );
}
