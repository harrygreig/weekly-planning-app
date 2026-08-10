import { useEffect, useState } from 'react';
import './App.css';
import { exampleWeekInput } from './data/exampleWeek';
import type { ChecklistCategory, ChecklistItem, FixedCommitment, FlexibleTask, ScheduleResult } from './types';
import { useStrava } from './hooks/useStrava';
import { DEFAULT_WAKE_TIME } from './logic/constants';
import { generateId } from './logic/id';
import { scheduleWeek } from './logic/scheduleWeek';
import { loadPersistedState, savePersistedState, type PersistedState } from './logic/storage';
import { todayDateString } from './logic/today';
import { ChecklistPage } from './pages/ChecklistPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DailyPlannerPage } from './pages/DailyPlannerPage';
import { HomeScreen } from './pages/HomeScreen';
import type { Page } from './pages/types';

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
  const [page, setPage] = useState<Page>('home');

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

  let content;
  switch (page) {
    case 'home':
      content = (
        <HomeScreen
          onNavigate={setPage}
          conflictCount={schedule.conflicts.length}
          checklistDoneCount={todaysItems.filter((item) => item.done).length}
          checklistTotalCount={todaysItems.length}
        />
      );
      break;
    case 'planner':
      content = (
        <DailyPlannerPage
          onNavigate={setPage}
          fixedCommitments={fixedCommitments}
          flexibleTasks={flexibleTasks}
          wakeTime={wakeTime}
          onWakeTimeChange={setWakeTime}
          schedule={schedule}
          isDirty={isDirty}
          isRegenerating={isRegenerating}
          onRegenerate={handleRegenerate}
          commitmentDraft={commitmentDraft}
          onCommitmentDraftChange={setCommitmentDraft}
          onSaveCommitment={handleSaveCommitment}
          onDeleteCommitment={handleDeleteCommitment}
          taskDraft={taskDraft}
          onTaskDraftChange={setTaskDraft}
          onSaveTask={handleSaveTask}
          onDeleteTask={handleDeleteTask}
          strava={strava}
        />
      );
      break;
    case 'checklist':
      content = (
        <ChecklistPage
          onNavigate={setPage}
          studyItems={studyItems}
          generalItems={generalItems}
          onAdd={addChecklistItem}
          onToggle={toggleChecklistItem}
          onDelete={deleteChecklistItem}
        />
      );
      break;
    case 'diet':
      content = <ComingSoonPage title="Diet Tracker" description="Meal and macro tracking." onNavigate={setPage} />;
      break;
    case 'gym':
      content = (
        <ComingSoonPage title="Gym Progress" description="Workout logs and progress over time." onNavigate={setPage} />
      );
      break;
  }

  return <div className="app">{content}</div>;
}
