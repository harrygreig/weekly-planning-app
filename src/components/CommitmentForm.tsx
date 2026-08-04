import { useState } from 'react';
import type { FormEvent } from 'react';
import { DAYS_OF_WEEK, type DayOfWeek, type FixedCategory, type FixedCommitment } from '../types';
import { generateId } from '../logic/id';
import { timeToMinutes } from '../logic/time';

const CATEGORIES: FixedCategory[] = ['school', 'work', 'sport', 'other'];
const WEEKDAYS: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const WEEKEND: DayOfWeek[] = ['Saturday', 'Sunday'];

interface CommitmentFormProps {
  initial: FixedCommitment | null;
  onSave: (commitment: FixedCommitment) => void;
  onCancel: () => void;
}

export function CommitmentForm({ initial, onSave, onCancel }: CommitmentFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [days, setDays] = useState<DayOfWeek[]>(initial?.days ?? ['Monday']);
  const [start, setStart] = useState(initial?.start ?? '09:00');
  const [end, setEnd] = useState(initial?.end ?? '10:00');
  const [category, setCategory] = useState<FixedCategory>(initial?.category ?? 'school');
  const [error, setError] = useState<string | null>(null);

  function toggleDay(day: DayOfWeek) {
    setDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    if (days.length === 0) {
      setError('Select at least one day.');
      return;
    }
    if (timeToMinutes(end) <= timeToMinutes(start)) {
      setError('End time must be after start time.');
      return;
    }
    const sortedDays = [...days].sort((a, b) => DAYS_OF_WEEK.indexOf(a) - DAYS_OF_WEEK.indexOf(b));
    onSave({ id: initial?.id ?? generateId(), name: name.trim(), days: sortedDays, start, end, category });
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. School" />
      </label>
      <div>
        <span className="form-label">Days</span>
        <div className="day-presets">
          <button type="button" onClick={() => setDays(WEEKDAYS)}>
            Weekdays
          </button>
          <button type="button" onClick={() => setDays(WEEKEND)}>
            Weekend
          </button>
          <button type="button" onClick={() => setDays([...DAYS_OF_WEEK])}>
            Every day
          </button>
        </div>
        <div className="day-checkboxes">
          {DAYS_OF_WEEK.map((d) => (
            <label key={d} className="day-checkbox" title={d}>
              <input type="checkbox" checked={days.includes(d)} onChange={() => toggleDay(d)} />
              {d.slice(0, 3)}
            </label>
          ))}
        </div>
      </div>
      <div className="form-row">
        <label>
          Start
          <input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          End
          <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      <label>
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value as FixedCategory)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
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
