import type { FixedCommitment } from '../types';
import { earliestDayIndex, formatDays } from '../logic/formatDays';
import { timeToMinutes } from '../logic/time';

interface CommitmentListProps {
  commitments: FixedCommitment[];
  onEdit: (commitment: FixedCommitment) => void;
  onDelete: (id: string) => void;
}

export function CommitmentList({ commitments, onEdit, onDelete }: CommitmentListProps) {
  if (commitments.length === 0) {
    return <p className="entity-list-empty">No fixed commitments yet.</p>;
  }

  const sorted = [...commitments].sort((a, b) => {
    const dayDiff = earliestDayIndex(a.days) - earliestDayIndex(b.days);
    return dayDiff !== 0 ? dayDiff : timeToMinutes(a.start) - timeToMinutes(b.start);
  });

  return (
    <ul className="entity-list">
      {sorted.map((commitment) => (
        <li key={commitment.id}>
          <div className="entity-list-info">
            <strong>{commitment.name}</strong>
            <span>
              {formatDays(commitment.days)} {commitment.start}-{commitment.end} · {commitment.category}
            </span>
          </div>
          <div className="entity-list-actions">
            <button type="button" onClick={() => onEdit(commitment)}>
              Edit
            </button>
            <button type="button" onClick={() => onDelete(commitment.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
