import { useEffect, useState } from 'react';
import './App.css';
import { exampleWeekInput } from './data/exampleWeek';
import type { ChecklistCategory, ChecklistItem, FixedCommitment, FlexibleTask, ScheduleResult } from './types';
import { Checklist } from './components/Checklist';
import { CommitmentForm } from './components/CommitmentForm';
import { CommitmentList } from './components/CommitmentList';
import { ConflictList } from './components/ConflictList';
import { StravaConnect } from './components/StravaConnect';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { WeekView } from './components/WeekView';
import { useStrava } from './hooks/useStrava';
import { DEFAULT_WAKE_TIME } from './logic/constants';
import { generateId } from './logic/id';
import { getSchedulingWindow } from './logic/schedulingWindow';
import { scheduleWeek } from './logic/scheduleWeek';
import { loadPersistedState, savePersistedState, type PersistedState } from './logic/storage';
import { formatFullDate, todayDateString } from './logic/today';

// Computed once per page load (not per component instance/render), so every
// useState initializer below reads the exact same snapshot without re-parsing
// localStorage - and without caring that React 18 StrictMode double-invokes
// initializers in dev, since the second call just returns the same object.
let cachedInitialState: PersistedState | null = null;
function getInitialState(): PersistedState {
  if (!cachedInitialState) {
    cachedInitialState = loadPersistedState() ?? {
      fixedCommitments: exampleWeekInput.fixedCommitments,
      flexibleTasks: exampleWeekInput.flexibleTasks,
      wakeTime: DEFAULT_WAKE_TIME,
      schedule: scheduleWeek(exampleWeekInput, { wakeTime: DEFAULT_WAKE_TIME }),
      checklistItems: [],
    };
  }
  return cachedInitialState;
}

export default function App() {
  const [fixedCommitments, setFixedCommitments] = useState<FixedCommitment[]>(
    () => getInitialState().fixedCommitments,
  );
  const [flexibleTasks, setFlexibleTasks] = useState<FlexibleTask[]>(() => getInitialState().flexibleTasks);
  const [wakeTime, setWakeTime] = useState(() => getInitialState().wakeTime);

  const [schedule, setSchedule] = useState<ScheduleResult>(() => getInitialState().schedule);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(() => getInitialState().checklistItems);
  const strava = useStrava();
  // The exact inputs the displayed `schedule` was generated from. Comparing
  // current state against this by reference (rather than an effect) tells us
  // whether there are unregenerated edits, without any mount-order footguns.
  const [scheduledFrom, setScheduledFrom] = useState(() => {
    const initial = getInitialState();
    return {
      fixedCommitments: initial.fixedCommitments,
      flexibleTasks: initial.flexibleTasks,
      wakeTime: initial.wakeTime,
      stravaConnected: false,
    };
  });

  // Autosaves on every change to any of these - covers both "edited a
  // commitment/task" and "clicked regenerate" (which only touches `schedule`).
  useEffect(() => {
    savePersistedState({ fixedCommitments, flexibleTasks, wakeTime, schedule, checklistItems });
  }, [fixedCommitments, flexibleTasks, wakeTime, schedule, checklistItems]);
  const isDirty =
    fixedCommitments !== scheduledFrom.fixedCommitments ||
    flexibleTasks !== scheduledFrom.flexibleTasks ||
    wakeTime !== scheduledFrom.wakeTime ||
    (strava.status === 'connected') !== scheduledFrom.stravaConnected;

  const [commitmentDraft, setCommitmentDraft] = useState<FixedCommitment | 'new' | null>(null);
  const [taskDraft, setTaskDraft] = useState<FlexibleTask | 'new' | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);

  async function handleRegenerate() {
    setIsRegenerating(true);
    try {
      let stravaActivitiesByDay;
      if (strava.status === 'connected') {
        // Falls back to regenerating without Strava data on failure (e.g. proxy not
        // running) rather than blocking the whole regenerate - strava.error still
        // surfaces the failure next to the Connect Strava button.
        stravaActivitiesByDay = await strava.fetchActivitiesByDay().catch(() => undefined);
      }
      setSchedule(scheduleWeek({ fixedCommitments, flexibleTasks }, { wakeTime, stravaActivitiesByDay }));
      setScheduledFrom({ fixedCommitments, flexibleTasks, wakeTime, stravaConnected: strava.status === 'connected' });
    } finally {
      setIsRegenerating(false);
    }
  }

  function handleSaveCommitment(commitment: FixedCommitment) {
    setFixedCommitments((prev) => {
      const exists = prev.some((c) => c.id === commitment.id);
      return exists ? prev.map((c) => (c.id === commitment.id ? commitment : c)) : [...prev, commitment];
    });
    setCommitmentDraft(null);
  }

  function handleDeleteCommitment(id: string) {
    if (!confirm('Delete this fixed commitment?')) return;
    setFixedCommitments((prev) => prev.filter((c) => c.id !== id));
  }

  function handleSaveTask(task: FlexibleTask) {
    setFlexibleTasks((prev) => {
      const exists = prev.some((t) => t.id === task.id);
      return exists ? prev.map((t) => (t.id === task.id ? task : t)) : [...prev, task];
    });
    setTaskDraft(null);
  }

  function handleDeleteTask(id: string) {
    if (!confirm('Delete this flexible task?')) return;
    setFlexibleTasks((prev) => prev.filter((t) => t.id !== id));
  }

  function addChecklistItem(category: ChecklistCategory, text: string) {
    setChecklistItems((prev) => [...prev, { id: generateId(), date: todayDateString(), category, text, done: false }]);
  }

  function toggleChecklistItem(id: string) {
    setChecklistItems((prev) => prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item)));
  }

  function deleteChecklistItem(id: string) {
    setChecklistItems((prev) => prev.filter((item) => item.id !== id));
  }

  const today = todayDateString();
  const todaysItems = checklistItems.filter((item) => item.date === today);
  const studyItems = todaysItems.filter((item) => item.category === 'study');
  const generalItems = todaysItems.filter((item) => item.category === 'general');

  return (
    <div className="app">
      <header className="app-header">
        <h1>Weekly Planner</h1>
        <div className="app-header-controls">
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
            <input type="time" value={wakeTime} onChange={(e) => setWakeTime(e.target.value)} />
          </label>
          {isDirty && <span className="dirty-note">Unsaved changes — regenerate to apply</span>}
          <button type="button" className="regenerate-button" onClick={handleRegenerate} disabled={isRegenerating}>
            {isRegenerating ? 'Regenerating…' : 'Regenerate week'}
          </button>
        </div>
      </header>

      <div className="app-body">
        <div className="sidebar">
          <section className="panel">
            <div className="panel-header">
              <h2>Fixed commitments</h2>
              {commitmentDraft === null && (
                <button type="button" onClick={() => setCommitmentDraft('new')}>
                  Add
                </button>
              )}
            </div>
            <CommitmentList
              commitments={fixedCommitments}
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
                <button type="button" onClick={() => setTaskDraft('new')}>
                  Add
                </button>
              )}
            </div>
            <TaskList tasks={flexibleTasks} onEdit={(task) => setTaskDraft(task)} onDelete={handleDeleteTask} />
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

        <div className="main">
          <section className="panel checklist-row">
            <div className="checklist-row-header">Today — {formatFullDate()}</div>
            <div className="checklist-row-body">
              <Checklist
                title="Study checklist"
                items={studyItems}
                onAdd={(text) => addChecklistItem('study', text)}
                onToggle={toggleChecklistItem}
                onDelete={deleteChecklistItem}
              />
              <Checklist
                title="Today's checklist"
                items={generalItems}
                onAdd={(text) => addChecklistItem('general', text)}
                onToggle={toggleChecklistItem}
                onDelete={deleteChecklistItem}
              />
            </div>
          </section>

          <section className="panel">
            <WeekView week={schedule.week} schedulingWindow={getSchedulingWindow(wakeTime)} />
          </section>
        </div>
      </div>
    </div>
  );
}
