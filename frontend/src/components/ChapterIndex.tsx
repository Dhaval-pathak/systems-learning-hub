import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, ListChecks } from 'lucide-react';
import type { Topic } from '../types/curriculum';
import type { ChapterHeading } from './ChapterReader';

interface Props {
  headings: ChapterHeading[];
  topics: Topic[];
  onToggleTopic: (topic: Topic) => void;
}

export function ChapterIndex({ headings, topics, onToggleTopic }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);

  if (headings.length === 0) return null;

  const trackedTopics = topics.slice(0, headings.length);
  const readCount = trackedTopics.filter((t) => t.status === 'mastered').length;
  const totalTracked = Math.max(trackedTopics.length, 1);
  const pct = Math.round((readCount / totalTracked) * 100);

  const scrollToHeading = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileOpen(false);
  };

  const renderList = () => (
    <ul className="toc-list">
      {headings.map((h) => {
        const linkedTopic = topics[h.index];
        const isDone = linkedTopic?.status === 'mastered';

        return (
          <li key={h.id} className="toc-item">
            {linkedTopic ? (
              <button
                type="button"
                className={`toc-tick-btn ${isDone ? 'checked' : ''}`}
                onClick={() => onToggleTopic(linkedTopic)}
                aria-label={isDone ? `Unmark ${h.title}` : `Mark ${h.title} as read`}
                title={isDone ? 'Marked read' : 'Mark as read'}
              >
                {isDone && <Check size={11} strokeWidth={3} />}
              </button>
            ) : (
              <span className="toc-bullet" />
            )}

            <button
              type="button"
              className={`toc-link-btn ${isDone ? 'done' : ''}`}
              onClick={() => scrollToHeading(h.id)}
            >
              {h.title}
            </button>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Desktop Floating Right-Side Index */}
      <aside className="chapter-toc-desktop" aria-label="Chapter Index">
        <div className="card toc-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="kpi-label" style={{ margin: 0 }}>On This Page</span>
            <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              {readCount}/{trackedTopics.length}
            </span>
          </div>
          <div className="progress-track" style={{ height: 4, marginBottom: 12 }}>
            <div className="progress-fill" style={{ width: `${pct}%` }} />
          </div>
          {renderList()}
        </div>
      </aside>

      {/* Tablet & Mobile Collapsible Index */}
      <div className="chapter-toc-mobile">
        <button
          type="button"
          className="mobile-toc-trigger"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ListChecks size={16} color="var(--accent)" />
            <span style={{ fontWeight: 600 }}>Sections &amp; Reading Progress</span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {readCount}/{trackedTopics.length} read
            {mobileOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        </button>

        {mobileOpen && <div className="mobile-toc-panel">{renderList()}</div>}
      </div>
    </>
  );
}
