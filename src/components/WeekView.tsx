import type { Week } from '../types';
import type { MinuteRange } from '../logic/schedulingWindow';
import { minutesToTime, timeToMinutes } from '../logic/time';
import { CATEGORY_COLORS } from './categoryColors';

const PX_PER_HOUR = 48;

function minutesToPx(minutes: number, windowStart: number): number {
  return ((minutes - windowStart) / 60) * PX_PER_HOUR;
}

interface WeekViewProps {
  week: Week;
  schedulingWindow: MinuteRange;
}

export function WeekView({ week, schedulingWindow }: WeekViewProps) {
  // A block can fall outside the configured scheduling window - e.g. a real
  // Strava activity logged before today's wake time. Expand the displayed
  // range to fit everything rather than clipping blocks off the top/bottom.
  const blockMinutes = week.flatMap((day) => day.blocks.flatMap((b) => [timeToMinutes(b.start), timeToMinutes(b.end)]));
  const displayStart = Math.min(schedulingWindow.start, ...blockMinutes);
  const displayEnd = Math.max(schedulingWindow.end, ...blockMinutes);

  const totalHours = (displayEnd - displayStart) / 60;
  const bodyHeight = totalHours * PX_PER_HOUR;
  const hourMarks = Array.from({ length: Math.floor(totalHours) + 1 }, (_, i) => displayStart + i * 60);
  const gridTemplateColumns = `56px repeat(${week.length}, minmax(0, 1fr))`;
  const gridlineStyle = {
    backgroundImage: `repeating-linear-gradient(to bottom, #eee 0, #eee 1px, transparent 1px, transparent ${PX_PER_HOUR}px)`,
  };

  return (
    <div className="week-view">
      <div className="week-row" style={{ gridTemplateColumns }}>
        <div />
        {week.map((day) => (
          <div key={day.day} className="day-header">
            {day.day}
          </div>
        ))}
      </div>
      <div className="week-row" style={{ gridTemplateColumns }}>
        <div className="hour-gutter" style={{ height: bodyHeight, ...gridlineStyle }}>
          {hourMarks.map((minutes) => (
            <span key={minutes} className="hour-label" style={{ top: minutesToPx(minutes, displayStart) }}>
              {minutesToTime(minutes)}
            </span>
          ))}
        </div>
        {week.map((day) => (
          <div key={day.day} className="day-column" style={{ height: bodyHeight, ...gridlineStyle }}>
            {day.blocks.map((block) => {
              const start = timeToMinutes(block.start);
              const end = timeToMinutes(block.end);
              const colors = CATEGORY_COLORS[block.category];
              const isStrava = block.source === 'strava';
              return (
                <div
                  key={block.id}
                  className={isStrava ? 'block block-strava' : 'block'}
                  title={
                    isStrava
                      ? `${block.name} (${block.start}-${block.end}) — from Strava, auto-detected`
                      : `${block.name} (${block.start}-${block.end})`
                  }
                  style={{
                    top: minutesToPx(start, displayStart),
                    height: Math.max(minutesToPx(end, displayStart) - minutesToPx(start, displayStart), 16),
                    background: colors.bg,
                    borderColor: colors.border,
                  }}
                >
                  {isStrava && <span className="strava-block-badge">Strava</span>}
                  <span className="block-name">{block.name}</span>
                  <span className="block-time">
                    {block.start}-{block.end}
                  </span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
