import type { Conflict } from '../types';

interface ConflictListProps {
  conflicts: Conflict[];
}

export function ConflictList({ conflicts }: ConflictListProps) {
  if (conflicts.length === 0) {
    return <p className="conflict-empty">No conflicts — everything fit.</p>;
  }

  return (
    <ul className="conflict-list">
      {conflicts.map((conflict) => (
        <li key={`${conflict.day}-${conflict.taskId}`}>{conflict.message}</li>
      ))}
    </ul>
  );
}
