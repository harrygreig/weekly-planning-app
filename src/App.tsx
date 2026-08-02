import { exampleWeekInput } from './data/exampleWeek';
import { scheduleWeek } from './logic/scheduleWeek';

/**
 * Stage 2 placeholder: dumps the full scheduled week (fixed + flexible
 * blocks) and any conflicts as plain text, so the scheduling logic can be
 * sanity-checked before the real UI exists. Replaced by the week-grid view
 * in a later stage.
 */
export default function App() {
  const { week, conflicts } = scheduleWeek(exampleWeekInput);

  return (
    <main style={{ fontFamily: 'monospace', padding: '1rem' }}>
      <h1>Weekly Planner - Stage 2 (scheduling logic, no UI yet)</h1>
      <p>Fixed and flexible blocks scheduled; week-grid view comes in stage 3.</p>
      {week.map((day) => (
        <section key={day.day}>
          <h2>{day.day}</h2>
          <ul>
            {day.blocks.map((block) => (
              <li key={block.id}>
                {block.start}-{block.end} [{block.category}] {block.name}
                {block.source === 'fixed' ? ' (fixed)' : ''}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section>
        <h2>Conflicts</h2>
        {conflicts.length === 0 ? (
          <p>(none)</p>
        ) : (
          <ul>
            {conflicts.map((conflict) => (
              <li key={`${conflict.day}-${conflict.taskId}`}>{conflict.message}</li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
