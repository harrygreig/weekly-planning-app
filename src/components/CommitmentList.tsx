import { DAYS_OF_WEEK, type FixedCommitment } from '../types';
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
    const dayDiff = DAYS_OF_WEEK.indexOf(a.day) - DAYS_OF_WEEK.indexOf(b.day);
    return dayDiff !== 0 ? dayDiff : timeToMinutes(a.start) - timeToMinutes(b.start);
  });

  return (
    <ul className="entity-list">
      {sorted.map((commitment) => (
        <li key={commitment.id}>
          <div className="entity-list-info">
            <strong>{commitment.name}</strong>
            <span>
              {commitment.day} {commitment.start}-{commitment.end} · {commitment.category}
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
