import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  List,
  Save,
  Terminal,
} from 'lucide-react';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { useCourse, useRecordQuiz, useSaveNotes, useSection, useUpdateTopic } from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';
import type { TopicStatus } from '../types/curriculum';

const STATUS_OPTIONS: { value: TopicStatus; label: string }[] = [
  { value: 'not_started', label: 'Untouched' },
  { value: 'forgot', label: 'Need Refresh' },
  { value: 'learning', label: 'Learning' },
  { value: 'mastered', label: 'Mastered' },
];

export function ModuleLessonPage() {
  const { courseId = 'systems-2027', sectionId = 'sec-00' } = useParams();
  const navigate = useNavigate();

  const { data: courseData } = useCourse(courseId);
  const { data, isLoading, error } = useSection(sectionId);
  const updateTopic = useUpdateTopic();
  const saveNotes = useSaveNotes();
  const recordQuiz = useRecordQuiz();

  const { recordModuleVisit, expandedDeepDive, toggleDeepDive } = useTrackerStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [notesDraft, setNotesDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    recordModuleVisit(courseId, sectionId);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [courseId, sectionId, recordModuleVisit]);

  useEffect(() => {
    if (data?.section) {
      setNotesDraft(data.section.userNotes ?? '');
      setSavedNotice('');
      setAnswers({});
      setQuizSubmitted(false);
    }
  }, [data?.section.id, data?.section.userNotes]);

  if (isLoading) return <div className="page-container">Loading module...</div>;
  if (error || !data) return <div className="page-container">Failed to load module: {String(error)}</div>;

  const { section, topics, questions } = data;
  const allSections = courseData?.sections ?? [];
  const idx = allSections.findIndex((s) => s.id === section.id);
  const prevSec = idx > 0 ? allSections[idx - 1] : null;
  const nextSec = idx >= 0 && idx < allSections.length - 1 ? allSections[idx + 1] : null;

  const isDeepOpen = Boolean(expandedDeepDive[section.id]);
  const isNotesDirty = notesDraft !== (section.userNotes ?? '');

  const handleSaveNotes = () => {
    saveNotes.mutate(
      { sectionId: section.id, userNotes: notesDraft },
      {
        onSuccess: () => {
          setSavedNotice('Saved');
          window.setTimeout(() => setSavedNotice(''), 2200);
        },
      }
    );
  };

  const handleQuizSubmit = () => {
    let score = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctIndex) score += 1;
    }
    setQuizSubmitted(true);
    recordQuiz.mutate({ sectionId: section.id, score, total: questions.length });
  };

  return (
    <div className="shell-with-sidebar">
      {/* Desktop Sidebar */}
      <aside className="lesson-sidebar">
        <div className="sidebar-section-label">
          {courseData?.course.title ?? 'Modules'} ({allSections.length})
        </div>
        {allSections.map((s) => {
          const ts = s.topics ?? [];
          const m = ts.filter((t) => t.status === 'mastered').length;
          const pct = ts.length ? Math.round((m / ts.length) * 100) : 0;
          const active = s.id === section.id;

          return (
            <Link
              key={s.id}
              to={`/courses/${courseId}/learn/${s.id}`}
              className={`sidebar-mod-link ${active ? 'active' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-dim)', fontFamily: 'var(--font-mono)' }}>
                <span>{s.timeRange}</span>
                <span>{m}/{ts.length}</span>
              </div>
              <div style={{ fontSize: '0.82rem', fontWeight: 600, lineHeight: 1.3 }}>{s.title}</div>
              <div className="progress-track" style={{ height: 4 }}>
                <div className="progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </Link>
          );
        })}
      </aside>

      {/* Mobile Compact Module Switcher Bar + Collapsible Drawer */}
      <div className="mobile-module-bar">
        <button
          className="mobile-module-trigger"
          onClick={() => setMobileMenuOpen((v) => !v)}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
            <List size={16} color="var(--accent)" />
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 600 }}>
              {section.title}
            </span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem', color: 'var(--text-muted)', flexShrink: 0 }}>
            {idx + 1}/{allSections.length}
            {mobileMenuOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        </button>

        {mobileMenuOpen && (
          <div className="mobile-module-drawer">
            {allSections.map((s) => {
              const ts = s.topics ?? [];
              const m = ts.filter((t) => t.status === 'mastered').length;
              const active = s.id === section.id;
              return (
                <Link
                  key={s.id}
                  to={`/courses/${courseId}/learn/${s.id}`}
                  className={`sidebar-mod-link ${active ? 'active' : ''}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>{s.title}</span>
                    <span className="badge badge-not_started">{m}/{ts.length}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <div className="page-container">
        <div className="section-header">
          <div>
            <div className="eyebrow">
              <Link to="/">Courses</Link> / <Link to={`/courses/${courseId}`}>{courseId}</Link> / {section.timeRange}
            </div>
            <h1 className="page-title">{section.title}</h1>
            <p className="page-subtitle">{section.subtitle}</p>
          </div>

          <div className="desktop-prev-next" style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-sm"
              disabled={!prevSec}
              onClick={() => prevSec && navigate(`/courses/${courseId}/learn/${prevSec.id}`)}
            >
              <ArrowLeft size={14} /> Prev
            </button>
            <button
              className="btn btn-primary btn-sm"
              disabled={!nextSec}
              onClick={() => nextSec && navigate(`/courses/${courseId}/learn/${nextSec.id}`)}
            >
              Next <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* 1. Architecture Visual Diagram */}
        {section.mermaidDiagram && (
          <MermaidDiagram chart={section.mermaidDiagram} title="Visual Flow & Architecture" />
        )}

        {/* 2. Calm 3-Bullet Mental Model + Optional Deep Dive Drawer */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="kpi-label">Mental Model</span>
            <button className="btn btn-sm" onClick={() => toggleDeepDive(section.id)}>
              {isDeepOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              {isDeepOpen ? 'Hide Deep Dive' : 'Deep Dive'}
            </button>
          </div>

          {section.mentalModelBullets?.length > 0 ? (
            <ul className="mental-list">
              {section.mentalModelBullets.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          ) : (
            <p style={{ margin: '8px 0 0', fontSize: '0.91rem' }}>{section.mentalModel}</p>
          )}

          {section.connectionHint && (
            <div style={{ marginTop: 10, fontSize: '0.82rem', color: 'var(--accent-teal)' }}>
              {section.connectionHint}
            </div>
          )}

          {section.cliWarmup && (
            <div className="warmup-bar" title="1-line local CLI / cold-coding warmup">
              <Terminal size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
              <span>{section.cliWarmup}</span>
            </div>
          )}

          {isDeepOpen && (
            <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
              <div style={{ marginBottom: 8, color: 'var(--text-primary)' }}>
                <strong>Stack Tie-In:</strong> {section.stackTieIn}
              </div>
              <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'var(--font-sans)', margin: 0 }}>
                {section.deepDiveMd}
              </pre>
            </div>
          )}
        </div>

        {/* 3. Compact Subtopics Checklist */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="kpi-label" style={{ marginBottom: 6 }}>
            Subtopics ({topics.filter((t) => t.status === 'mastered').length}/{topics.length} mastered)
          </div>

          {topics.map((topic) => {
            const isOpen = Boolean(expandedTopics[topic.id]);
            return (
              <div key={topic.id} className="subtopic-row">
                <div className="subtopic-head">
                  <button
                    onClick={() =>
                      setExpandedTopics((prev) => ({ ...prev, [topic.id]: !prev[topic.id] }))
                    }
                    className="subtopic-toggle-btn"
                  >
                    {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    <span>{topic.title}</span>
                  </button>

                  <div className="status-pills">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        className={`status-btn ${topic.status === opt.value ? `active-${opt.value}` : ''}`}
                        onClick={() =>
                          updateTopic.mutate({
                            topicId: topic.id,
                            sectionId: section.id,
                            courseKey: courseId,
                            status: opt.value,
                            confidence: opt.value === 'mastered' ? 5 : opt.value === 'forgot' ? 1 : topic.confidence,
                          })
                        }
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)', marginTop: 6, paddingLeft: 24 }}>
                  {topic.summary}
                </div>

                {isOpen && (
                  <div style={{ marginTop: 10, paddingLeft: 24, fontSize: '0.86rem' }}>
                    <div style={{ marginBottom: 6 }}>
                      <strong>How it works:</strong> {topic.keyDetails}
                    </div>
                    <div style={{ color: 'var(--status-forgot)', marginBottom: 6 }}>
                      <strong>Production failure:</strong> {topic.prodFailure}
                    </div>
                    {topic.codeSnippet && (
                      <pre className="code-block">
                        <code>{topic.codeSnippet}</code>
                      </pre>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* 4. Knowledge Check — 5 Questions */}
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
            <div>
              <div className="kpi-label">Knowledge Check · {questions.length} Questions</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Test active recall before moving to the next module.
              </div>
            </div>
            {section.quizTotal > 0 && (
              <span className="badge badge-mastered">
                Best: {section.quizBestScore}/{section.quizTotal}
              </span>
            )}
          </div>

          {questions.map((q, qi) => {
            const chosen = answers[q.id];
            return (
              <div key={q.id} style={{ marginBottom: 16 }}>
                <div style={{ fontWeight: 600, fontSize: '0.91rem', marginBottom: 8 }}>
                  {qi + 1}. {q.question}
                </div>
                {q.options.map((opt, oi) => {
                  let cls = 'quiz-option';
                  if (quizSubmitted) {
                    if (oi === q.correctIndex) cls += ' correct';
                    else if (chosen === oi) cls += ' wrong';
                  } else if (chosen === oi) {
                    cls += ' selected';
                  }
                  return (
                    <button
                      key={oi}
                      className={cls}
                      disabled={quizSubmitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: oi }))}
                    >
                      {opt}
                    </button>
                  );
                })}
                {quizSubmitted && (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '8px 10px', background: 'var(--bg-elevated)', borderRadius: 6 }}>
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                )}
              </div>
            );
          })}

          {questions.length > 0 && (
            <div style={{ display: 'flex', gap: 10 }}>
              {!quizSubmitted ? (
                <button
                  className="btn btn-primary"
                  disabled={Object.keys(answers).length < questions.length}
                  onClick={handleQuizSubmit}
                >
                  <CheckCircle2 size={15} /> Submit ({Object.keys(answers).length}/{questions.length})
                </button>
              ) : (
                <button
                  className="btn"
                  onClick={() => {
                    setAnswers({});
                    setQuizSubmitted(false);
                  }}
                >
                  Retry Quiz
                </button>
              )}
            </div>
          )}
        </div>

        {/* 5. Personal Notes */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span className="kpi-label">Your Quick Notes (No Hand-Waving)</span>
            {savedNotice && <span style={{ fontSize: '0.78rem', color: 'var(--status-mastered)' }}>{savedNotice}</span>}
          </div>
          <textarea
            className="notes-textarea"
            value={notesDraft}
            onChange={(e) => setNotesDraft(e.target.value)}
            placeholder="Summarize how this works in your own words..."
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
            <button
              className="btn btn-primary btn-sm"
              disabled={!isNotesDirty || saveNotes.isPending}
              onClick={handleSaveNotes}
            >
              <Save size={14} /> {saveNotes.isPending ? 'Saving...' : 'Save Notes'}
            </button>
          </div>
        </div>

        {/* Mobile Bottom Prev / Next Bar */}
        <div className="mobile-lesson-pager">
          <button
            className="btn"
            style={{ flex: 1, justifyContent: 'center' }}
            disabled={!prevSec}
            onClick={() => prevSec && navigate(`/courses/${courseId}/learn/${prevSec.id}`)}
          >
            <ArrowLeft size={15} /> Previous
          </button>
          <button
            className="btn btn-primary"
            style={{ flex: 1, justifyContent: 'center' }}
            disabled={!nextSec}
            onClick={() => nextSec && navigate(`/courses/${courseId}/learn/${nextSec.id}`)}
          >
            Next <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
