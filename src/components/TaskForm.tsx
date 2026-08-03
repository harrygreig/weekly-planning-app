import { useState } from 'react';
import type { FormEvent } from 'react';
import type { FlexibleCategory, FlexibleTask, PreferredWindow, Priority } from '../types';
import { generateId } from '../logic/id';

const CATEGORIES: FlexibleCategory[] = ['study', 'exercise', 'meal', 'social', 'wind-down'];
const WINDOWS: PreferredWindow[] = ['morning', 'afternoon', 'evening', 'after-school', 'anytime'];
const PRIORITIES: Priority[] = [1, 2, 3, 4, 5];

interface TaskFormProps {
  initial: FlexibleTask | null;
  onSave: (task: FlexibleTask) => void;
  onCancel: () => void;
}

export function TaskForm({ initial, onSave, onCancel }: TaskFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [category, setCategory] = useState<FlexibleCategory>(initial?.category ?? 'study');
  const [durationMinutes, setDurationMinutes] = useState(initial?.durationMinutes ?? 30);
  const [frequencyMode, setFrequencyMode] = useState<'daily' | 'weekly'>(
    initial && initial.frequency !== 'daily' ? 'weekly' : 'daily',
  );
  const [timesPerWeek, setTimesPerWeek] = useState(
    initial && typeof initial.frequency === 'number' ? initial.frequency : 3,
  );
  const [preferredWindow, setPreferredWindow] = useState<PreferredWindow>(initial?.preferredWindow ?? 'anytime');
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 3);
  const [flexible, setFlexible] = useState(initial?.flexible ?? false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    if (durationMinutes <= 0) {
      setError('Duration must be greater than 0.');
      return;
    }
    if (frequencyMode === 'weekly' && (timesPerWeek < 1 || timesPerWeek > 7)) {
      setError('Times per week must be between 1 and 7.');
      return;
    }
    onSave({
      id: initial?.id ?? generateId(),
      name: name.trim(),
      category,
      durationMinutes,
      frequency: frequencyMode === 'daily' ? 'daily' : timesPerWeek,
      preferredWindow,
      priority,
      flexible,
    });
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Study" />
      </label>
      <label>
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value as FlexibleCategory)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label>
        Duration (minutes)
        <input
          type="number"
          min={5}
          step={5}
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(Number(e.target.value))}
        />
      </label>
      <fieldset className="form-row">
        <label>
          <input
            type="radio"
            name="frequency-mode"
            checked={frequencyMode === 'daily'}
            onChange={() => setFrequencyMode('daily')}
          />
          Every day
        </label>
        <label>
          <input
            type="radio"
            name="frequency-mode"
            checked={frequencyMode === 'weekly'}
            onChange={() => setFrequencyMode('weekly')}
          />
          <input
            type="number"
            min={1}
            max={7}
            disabled={frequencyMode !== 'weekly'}
            value={timesPerWeek}
            onChange={(e) => setTimesPerWeek(Number(e.target.value))}
            style={{ width: '3rem', marginLeft: '0.25rem', marginRight: '0.25rem' }}
          />
          times/week
        </label>
      </fieldset>
      <label>
        Preferred window
        <select value={preferredWindow} onChange={(e) => setPreferredWindow(e.target.value as PreferredWindow)}>
          {WINDOWS.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </label>
      <label>
        Priority (1 = highest)
        <select value={priority} onChange={(e) => setPriority(Number(e.target.value) as Priority)}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <label className="checkbox-label">
        <input type="checkbox" checked={flexible} onChange={(e) => setFlexible(e.target.checked)} />
        Flexible (may be scheduled within 60 min of a fixed commitment ending)
      </label>
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="submit">{initial ? 'Save' : 'Add'}</button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
