import type { ReactNode } from 'react';
import type { Page } from '../pages/types';

interface PageHeaderProps {
  title: string;
  onNavigate: (page: Page) => void;
  children?: ReactNode;
}

export function PageHeader({ title, onNavigate, children }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-header-top">
        <button type="button" className="back-link" onClick={() => onNavigate('home')}>
          ← Home
        </button>
        <h1>{title}</h1>
      </div>
      {children && <div className="page-header-controls">{children}</div>}
    </header>
  );
}
