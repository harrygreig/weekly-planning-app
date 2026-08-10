import { Checklist } from '../components/Checklist';
import { PageHeader } from '../components/PageHeader';
import type { ChecklistCategory, ChecklistItem } from '../types';
import { formatFullDate } from '../logic/today';
import type { Page } from './types';

interface ChecklistPageProps {
  onNavigate: (page: Page) => void;
  studyItems: ChecklistItem[];
  generalItems: ChecklistItem[];
  onAdd: (category: ChecklistCategory, text: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function ChecklistPage({ onNavigate, studyItems, generalItems, onAdd, onToggle, onDelete }: ChecklistPageProps) {
  return (
    <div className="page">
      <PageHeader title="Checklist" onNavigate={onNavigate} />
      <p className="page-subtitle">{formatFullDate()}</p>
      <div className="checklist-page-body">
        <section className="panel">
          <Checklist
            title="Study checklist"
            items={studyItems}
            onAdd={(text) => onAdd('study', text)}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        </section>
        <section className="panel">
          <Checklist
            title="Today's checklist"
            items={generalItems}
            onAdd={(text) => onAdd('general', text)}
            onToggle={onToggle}
            onDelete={onDelete}
          />
        </section>
      </div>
    </div>
  );
}
