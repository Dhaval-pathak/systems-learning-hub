import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, Plus, X } from 'lucide-react';
import { useAuthState, useCourses, useImportCourse } from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';
import type { CourseBundle } from '../types/curriculum';

const COURSE_TEMPLATE = `{
  "course": {
    "id": "course-hld-2027",
    "slug": "hld-2027",
    "title": "System Design & HLD Drills",
    "description": "URL Shortener, Pastebin, Distributed Rate Limiter, and Flash-Sale Locking.",
    "level": "SDE-2 Prep",
    "orderIndex": 1
  },
  "sections": [
    {
      "id": "hld-sec-01",
      "orderIndex": 0,
      "title": "0. Distributed Rate Limiter",
      "timeRange": "Module 0",
      "subtitle": "Token Bucket + Atomic Redis Lua + 429 Headers",
      "mentalModel": "Rate limiters must atomically read-check-decrement state without race conditions.",
      "mentalModelBullets": [
        "Token Bucket allows controlled bursts while enforcing average RPS.",
        "Use Redis Lua scripts so check + decrement execute atomically in 1 RTT.",
        "Return Retry-After and X-RateLimit-Remaining headers cleanly."
      ],
      "mermaidDiagram": "flowchart LR\\nA[\\"Client\\"] --> B[\\"API Gateway\\"]\\nB --> C[\\"Redis Lua Token Bucket\\"]",
      "cliWarmup": "redis-cli EVAL \\"return redis.call('PING')\\" 0",
      "deepDiveMd": "Compare Fixed Window, Sliding Window Log, and Token Bucket trade-offs.",
      "stackTieIn": "Active HLD Prep + StageDrop Redis rate limiting.",
      "topics": [
        {
          "id": "hld-t-1",
          "orderIndex": 1,
          "title": "Token Bucket vs Sliding Window",
          "summary": "Memory cost vs burst handling across algorithms.",
          "keyDetails": "Token bucket needs only 2 integers per user key (tokens + last_refill_ts).",
          "prodFailure": "Fixed window boundary bursts allow 2x traffic across minute edges."
        }
      ]
    }
  ],
  "questions": []
}`;

export function CoursesPage() {
  const navigate = useNavigate();
  const { data: auth } = useAuthState();
  const { data: courses, isLoading, error } = useCourses();
  const importCourse = useImportCourse();
  const { lastCourseSlug, lastSectionByCourse } = useTrackerStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [jsonInput, setJsonInput] = useState(COURSE_TEMPLATE);
  const [importErr, setImportErr] = useState('');

  if (isLoading) {
    return <div className="page-wide">Loading courses...</div>;
  }
  if (error || !courses) {
    return <div className="page-wide">Failed to load courses: {String(error)}</div>;
  }

  const canImportGlobalCourse = !auth?.backendReachable || auth.authenticated;
  const resumeSlug = lastCourseSlug || courses[0]?.slug || 'systems-2027';
  const resumeSection = lastSectionByCourse[resumeSlug] || 'sec-00';

  const handleImportCourse = () => {
    try {
      const parsed = JSON.parse(jsonInput) as CourseBundle;
      importCourse.mutate(parsed, {
        onSuccess: () => {
          setShowAddModal(false);
          setImportErr('');
        },
        onError: (e) => setImportErr(String(e)),
      });
    } catch {
      setImportErr('Invalid JSON syntax. Please check your course bundle.');
    }
  };

  return (
    <div className="page-wide">
      <div className="section-header">
        <div>
          <div className="eyebrow">SELF-PACED LEARNING PLATFORM</div>
          <h1 className="page-title">Your Courses</h1>
          <p className="page-subtitle">
            Clean, ordered modules with Mermaid diagrams, 5-question recall checks, and automatic progress tracking.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {canImportGlobalCourse && (
            <button
              className="btn"
              onClick={() => {
                setImportErr('');
                setShowAddModal(true);
              }}
            >
              <Plus size={15} /> Add Course JSON
            </button>
          )}
          <button
            className="btn btn-primary"
            onClick={() => navigate(`/courses/${resumeSlug}/learn/${resumeSection}`)}
          >
            Continue Learning <ArrowRight size={15} />
          </button>
        </div>
      </div>

      <div className="grid-2">
        {courses.map((c) => {
          const pct = c.topicsTotal ? Math.round((c.topicsMastered / c.topicsTotal) * 100) : 0;
          const nextMod = lastSectionByCourse[c.slug];

          return (
            <div key={c.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className="badge badge-not_started">{c.level || 'Self-Paced'}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  {c.modulesCount} Modules · {c.topicsTotal} Topics
                </span>
              </div>

              <div>
                <h2 style={{ margin: 0, fontSize: '1.15rem' }}>{c.title}</h2>
                <p style={{ margin: '6px 0 0', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {c.description}
                </p>
              </div>

              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                <span>
                  {c.topicsMastered}/{c.topicsTotal} mastered ({pct}%)
                </span>
                {c.topicsForgot > 0 && (
                  <span style={{ color: 'var(--status-forgot)' }}>{c.topicsForgot} need refresh</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                <Link to={`/courses/${c.slug}`} className="btn btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                  <BookOpen size={14} /> Curriculum
                </Link>
                {nextMod && (
                  <Link
                    to={`/courses/${c.slug}/learn/${nextMod}`}
                    className="btn btn-primary btn-sm"
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Resume <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <div className="modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="modal-box" style={{ maxWidth: 720 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <strong>Import New Course Bundle (JSON)</strong>
              <button className="icon-btn" onClick={() => setShowAddModal(false)}>
                <X size={16} />
              </button>
            </div>
            <p style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 0 }}>
              Paste a Course JSON bundle to add a new track alongside your existing courses (zero external DB needed).
            </p>
            <textarea
              className="notes-textarea"
              style={{ minHeight: 280, fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            {importErr && (
              <div style={{ color: 'var(--status-forgot)', fontSize: '0.82rem', marginTop: 8 }}>
                {importErr}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button className="btn" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleImportCourse} disabled={importCourse.isPending}>
                {importCourse.isPending ? 'Importing...' : 'Add Course'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
