import type { FlexibleTask } from '../types';

interface TaskListProps {
  tasks: FlexibleTask[];
  onEdit: (task: FlexibleTask) => void;
  onDelete: (id: string) => void;
}

export function TaskList({ tasks, onEdit, onDelete }: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="entity-list-empty">No flexible tasks yet.</p>;
  }

  return (
    <ul className="entity-list">
      {tasks.map((task) => (
        <li key={task.id}>
          <div className="entity-list-info">
            <strong>{task.name}</strong>
            <span>
              {task.durationMinutes}min · {task.frequency === 'daily' ? 'daily' : `${task.frequency}x/week`} ·{' '}
              {task.preferredWindow} · priority {task.priority}
              {task.flexible ? ' · flexible' : ''}
            </span>
          </div>
          <div className="entity-list-actions">
            <button type="button" onClick={() => onEdit(task)}>
              Edit
            </button>
            <button type="button" onClick={() => onDelete(task.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
