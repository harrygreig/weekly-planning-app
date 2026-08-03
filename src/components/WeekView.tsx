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
  const totalHours = (schedulingWindow.end - schedulingWindow.start) / 60;
  const bodyHeight = totalHours * PX_PER_HOUR;
  const hourMarks = Array.from({ length: Math.floor(totalHours) + 1 }, (_, i) => schedulingWindow.start + i * 60);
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
            <span key={minutes} className="hour-label" style={{ top: minutesToPx(minutes, schedulingWindow.start) }}>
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
              return (
                <div
                  key={block.id}
                  className="block"
                  title={`${block.name} (${block.start}-${block.end})`}
                  style={{
                    top: minutesToPx(start, schedulingWindow.start),
                    height: Math.max(minutesToPx(end, schedulingWindow.start) - minutesToPx(start, schedulingWindow.start), 16),
                    background: colors.bg,
                    borderColor: colors.border,
                  }}
                >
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
