import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useCourse, useCourses } from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';

export function QuickSearchModal() {
  const navigate = useNavigate();
  const { searchOpen, setSearchOpen, lastCourseSlug } = useTrackerStore();
  const { data: courses } = useCourses();
  const { data: activeCourseDetail } = useCourse(lastCourseSlug || courses?.[0]?.slug);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(!searchOpen);
      } else if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    if (!activeCourseDetail) return [];
    const q = query.trim().toLowerCase();
    const hits: { sectionId: string; title: string; subtitle: string; badge: string }[] = [];

    for (const sec of activeCourseDetail.sections) {
      const secMatch =
        !q ||
        sec.title.toLowerCase().includes(q) ||
        sec.subtitle.toLowerCase().includes(q) ||
        sec.mentalModel.toLowerCase().includes(q);
      if (secMatch) {
        hits.push({
          sectionId: sec.id,
          title: sec.title,
          subtitle: sec.subtitle,
          badge: sec.timeRange,
        });
      }
      for (const t of sec.topics ?? []) {
        if (
          q &&
          (t.title.toLowerCase().includes(q) ||
            t.summary.toLowerCase().includes(q) ||
            t.keyDetails.toLowerCase().includes(q))
        ) {
          hits.push({
            sectionId: sec.id,
            title: t.title,
            subtitle: `Inside ${sec.title}`,
            badge: t.status,
          });
        }
      }
    }
    return hits.slice(0, 14);
  }, [activeCourseDetail, query]);

  if (!searchOpen) return null;

  const targetSlug = activeCourseDetail?.course.slug ?? 'systems-2027';

  return (
    <div className="modal-backdrop" onClick={() => setSearchOpen(false)}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <Search size={17} color="var(--text-muted)" />
          <input
            autoFocus
            className="input"
            placeholder="Search modules or concepts (e.g., MVCC, QUIC, fsync, Redis, eBPF)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="icon-btn" onClick={() => setSearchOpen(false)}>
            <X size={16} />
          </button>
        </div>

        <div style={{ maxHeight: 380, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
          {results.map((r, idx) => (
            <button
              key={`${r.sectionId}-${idx}`}
              className="btn"
              style={{ width: '100%', justifyContent: 'space-between', textAlign: 'left', padding: '10px 12px' }}
              onClick={() => {
                setSearchOpen(false);
                setQuery('');
                navigate(`/courses/${targetSlug}/learn/${r.sectionId}`);
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{r.title}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.subtitle}</div>
              </div>
              <span className="badge badge-not_started">{r.badge}</span>
            </button>
          ))}
          {results.length === 0 && (
            <div style={{ padding: 18, textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No matching concepts found.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
