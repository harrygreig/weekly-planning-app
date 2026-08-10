import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ChecklistItem } from '../types';

interface ChecklistProps {
  title: string;
  items: ChecklistItem[];
  onAdd: (text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function Checklist({ title, items, onAdd, onToggle, onDelete }: ChecklistProps) {
  const [text, setText] = useState('');

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!text.trim()) return;
    onAdd(text.trim());
    setText('');
  }

  const doneCount = items.filter((item) => item.done).length;

  return (
    <div className="checklist">
      <h3>
        {title}
        {items.length > 0 && (
          <span className="checklist-count">
            {doneCount}/{items.length}
          </span>
        )}
      </h3>
      <form className="checklist-add-form" onSubmit={handleSubmit}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Add an item…"
          aria-label={`Add to ${title}`}
        />
        <button type="submit">Add</button>
      </form>
      {items.length === 0 ? (
        <p className="checklist-empty">Nothing here yet.</p>
      ) : (
        <ul className="checklist-items">
          {items.map((item) => (
            <li key={item.id} className={item.done ? 'checklist-item done' : 'checklist-item'}>
              <label>
                <input type="checkbox" checked={item.done} onChange={() => onToggle(item.id)} />
                <span>{item.text}</span>
              </label>
              <button type="button" className="checklist-delete" onClick={() => onDelete(item.id)} aria-label="Delete">
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
