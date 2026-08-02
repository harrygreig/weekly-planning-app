import { exampleWeekInput } from './data/exampleWeek';
import { buildWeekSkeleton } from './logic/buildWeek';

/**
 * Stage 1 placeholder: dumps the hardcoded example week as plain text so the
 * data model can be sanity-checked before any scheduling logic or real UI
 * exists. Replaced by the week-grid view in a later stage.
 */
export default function App() {
  const week = buildWeekSkeleton(exampleWeekInput.fixedCommitments);

  return (
    <main style={{ fontFamily: 'monospace', padding: '1rem' }}>
      <h1>Weekly Planner - Stage 1 (data model only)</h1>
      <p>Fixed commitments placed; flexible tasks not scheduled yet.</p>
      {week.map((day) => (
        <section key={day.day}>
          <h2>{day.day}</h2>
          {day.blocks.length === 0 ? (
            <p>(no fixed commitments)</p>
          ) : (
            <ul>
              {day.blocks.map((block) => (
                <li key={block.id}>
                  {block.start}-{block.end} [{block.category}] {block.name}
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </main>
  );
}
