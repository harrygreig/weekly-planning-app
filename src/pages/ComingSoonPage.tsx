import { PageHeader } from '../components/PageHeader';
import type { Page } from './types';

interface ComingSoonPageProps {
  title: string;
  description: string;
  onNavigate: (page: Page) => void;
}

export function ComingSoonPage({ title, description, onNavigate }: ComingSoonPageProps) {
  return (
    <div className="page">
      <PageHeader title={title} onNavigate={onNavigate} />
      <div className="panel coming-soon">
        <p>{description}</p>
        <p className="coming-soon-note">Not built yet.</p>
      </div>
    </div>
  );
}
