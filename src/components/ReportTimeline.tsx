import type { TimelineEntry } from '../types';
import { formatDateTime } from '../lib/date';

export function ReportTimeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <ol className="timeline" data-testid="status-timeline">
      {entries.map((entry, index) => (
        <li className="timeline-item" key={`${entry.at}-${index}`}>
          <span className="timeline-dot" aria-hidden="true" />
          <div className="timeline-body">
            <div className="timeline-head">
              <strong>{entry.action}</strong>
              <span className="muted">{formatDateTime(entry.at)}</span>
            </div>
            <div className="timeline-text">
              {entry.actor}
              {entry.note ? ` · ${entry.note}` : ''}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
