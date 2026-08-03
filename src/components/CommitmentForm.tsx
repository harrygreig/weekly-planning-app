import { useState } from 'react';
import type { FormEvent } from 'react';
import { DAYS_OF_WEEK, type DayOfWeek, type FixedCategory, type FixedCommitment } from '../types';
import { generateId } from '../logic/id';
import { timeToMinutes } from '../logic/time';

const CATEGORIES: FixedCategory[] = ['school', 'work', 'sport', 'other'];

interface CommitmentFormProps {
  initial: FixedCommitment | null;
  onSave: (commitment: FixedCommitment) => void;
  onCancel: () => void;
}

export function CommitmentForm({ initial, onSave, onCancel }: CommitmentFormProps) {
  const [name, setName] = useState(initial?.name ?? '');
  const [day, setDay] = useState<DayOfWeek>(initial?.day ?? 'Monday');
  const [start, setStart] = useState(initial?.start ?? '09:00');
  const [end, setEnd] = useState(initial?.end ?? '10:00');
  const [category, setCategory] = useState<FixedCategory>(initial?.category ?? 'school');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    if (timeToMinutes(end) <= timeToMinutes(start)) {
      setError('End time must be after start time.');
      return;
    }
    onSave({ id: initial?.id ?? generateId(), name: name.trim(), day, start, end, category });
  }

  return (
    <form className="entity-form" onSubmit={handleSubmit}>
      <label>
        Name
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. School" />
      </label>
      <label>
        Day
        <select value={day} onChange={(e) => setDay(e.target.value as DayOfWeek)}>
          {DAYS_OF_WEEK.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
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
