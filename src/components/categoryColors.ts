import type { BlockCategory } from '../types';

export const CATEGORY_COLORS: Record<BlockCategory, { bg: string; border: string }> = {
  school: { bg: '#dbeafe', border: '#3b82f6' },
  work: { bg: '#ede9fe', border: '#8b5cf6' },
  sport: { bg: '#dcfce7', border: '#22c55e' },
  other: { bg: '#f3f4f6', border: '#9ca3af' },
  study: { bg: '#fef3c7', border: '#f59e0b' },
  exercise: { bg: '#ccfbf1', border: '#14b8a6' },
  meal: { bg: '#ffe4e6', border: '#fb7185' },
  social: { bg: '#fae8ff', border: '#c026d3' },
  'wind-down': { bg: '#e2e8f0', border: '#64748b' },
};
