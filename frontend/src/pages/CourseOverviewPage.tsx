import { Link, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, RefreshCw } from 'lucide-react';
import { useCourse } from '../hooks/useRoadmap';
import { useTrackerStore, type TopicFilter } from '../store/useTrackerStore';

export function CourseOverviewPage() {
  const { courseId = 'systems-2027' } = useParams();
  const { data, isLoading, error } = useCourse(courseId);
  const { activeFilter, setActiveFilter, lastSectionByCourse } = useTrackerStore();

  if (isLoading) return <div className="page-wide">Loading curriculum...</div>;
  if (error || !data) return <div className="page-wide">Failed to load course: {String(error)}</div>;

  const { course, sections } = data;
  const pct = course.topicsTotal ? Math.round((course.topicsMastered / course.topicsTotal) * 100) : 0;

  const filtered = sections.filter((s) => {
    if (activeFilter === 'all') return true;
    return (s.topics ?? []).some((t) => t.status === activeFilter);
  });

  const resumeSectionId =
    lastSectionByCourse[course.slug] ??
    sections.find((s) => (s.topics ?? []).some((t) => t.status !== 'mastered'))?.id ??
    sections[0]?.id;

  return (
    <div className="page-wide">
      <div className="section-header">
        <div>
          <div className="eyebrow">
            <Link to="/">Courses</Link> / {course.slug}
          </div>
          <h1 className="page-title">{course.title}</h1>
          <p className="page-subtitle">{course.description}</p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {course.sourceUrl && (
            <a className="btn btn-sm" href={course.sourceUrl} target="_blank" rel="noreferrer">
              <Clock size={14} /> Source Video
            </a>
          )}
          {resumeSectionId && (
            <Link to={`/courses/${course.slug}/learn/${resumeSectionId}`} className="btn btn-primary btn-sm">
              Resume Module <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, flexWrap: 'wrap', gap: 8 }}>
          <strong>
            Course Progress: {course.topicsMastered}/{course.topicsTotal} concepts mastered ({pct}%)
          </strong>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {(
              [
                ['all', `All (${sections.length})`],
                ['forgot', 'Need Refresh'],
                ['learning', 'Learning'],
                ['mastered', 'Mastered'],
              ] as [TopicFilter, string][]
            ).map(([val, label]) => (
              <button
                key={val}
                className={`filter-chip ${activeFilter === val ? 'active' : ''}`}
                onClick={() => setActiveFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="grid-2">
        {filtered.map((sec) => {
          const topics = sec.topics ?? [];
          const mastered = topics.filter((t) => t.status === 'mastered').length;
          const forgot = topics.filter((t) => t.status === 'forgot').length;
          const secPct = topics.length ? Math.round((mastered / topics.length) * 100) : 0;

          return (
            <Link
              key={sec.id}
              to={`/courses/${course.slug}/learn/${sec.id}`}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
                color: 'var(--text-primary)',
                textDecoration: 'none',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="eyebrow" style={{ margin: 0 }}>{sec.timeRange}</span>
                {mastered === topics.length && topics.length > 0 ? (
                  <span className="badge badge-mastered">
                    <CheckCircle2 size={12} /> Mastered
                  </span>
                ) : forgot > 0 ? (
                  <span className="badge badge-forgot">
                    <RefreshCw size={12} /> {forgot} Need Refresh
                  </span>
                ) : (
                  <span className="badge badge-not_started">
                    {mastered}/{topics.length} done
                  </span>
                )}
              </div>

              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{sec.title}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 3 }}>
                  {sec.subtitle}
                </div>
              </div>

              <div className="progress-track" style={{ marginTop: 'auto' }}>
                <div className="progress-fill" style={{ width: `${secPct}%` }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                <span>5 recall questions</span>
                <span>{sec.quizTotal > 0 ? `Best quiz: ${sec.quizBestScore}/${sec.quizTotal}` : 'Quiz pending'}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
