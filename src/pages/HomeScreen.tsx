import type { Page } from './types';

interface Tile {
  page: Page;
  title: string;
  description: string;
  available: boolean;
}

const TILES: Tile[] = [
  {
    page: 'planner',
    title: 'Daily Planner',
    description: 'Fixed commitments, flexible tasks, and your generated week.',
    available: true,
  },
  {
    page: 'checklist',
    title: 'Checklist',
    description: "Study checklist and today's to-dos.",
    available: true,
  },
  {
    page: 'diet',
    title: 'Diet Tracker',
    description: 'Meal and macro tracking.',
    available: false,
  },
  {
    page: 'gym',
    title: 'Gym Progress',
    description: 'Workout logs and progress over time.',
    available: false,
  },
];

interface HomeScreenProps {
  onNavigate: (page: Page) => void;
  conflictCount: number;
  checklistDoneCount: number;
  checklistTotalCount: number;
}

export function HomeScreen({ onNavigate, conflictCount, checklistDoneCount, checklistTotalCount }: HomeScreenProps) {
  return (
    <div className="home-screen">
      <h1>Weekly Planner</h1>
      <p className="home-subtitle">What do you want to do?</p>
      <div className="home-tiles">
        {TILES.map((tile) => (
          <button
            key={tile.page}
            type="button"
            className={tile.available ? 'home-tile' : 'home-tile home-tile-soon'}
            onClick={() => onNavigate(tile.page)}
          >
            <span className="home-tile-title">{tile.title}</span>
            <span className="home-tile-description">{tile.description}</span>
            {tile.page === 'planner' && conflictCount > 0 && (
              <span className="home-tile-badge home-tile-badge-warn">
                {conflictCount} conflict{conflictCount === 1 ? '' : 's'}
              </span>
            )}
            {tile.page === 'checklist' && checklistTotalCount > 0 && (
              <span className="home-tile-badge">
                {checklistDoneCount}/{checklistTotalCount} done today
              </span>
            )}
            {!tile.available && <span className="home-tile-badge home-tile-badge-soon">Coming soon</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
