import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  List,
  RefreshCw,
  Save,
  Terminal,
} from 'lucide-react';
import { ChapterIndex } from '../components/ChapterIndex';
import { ChapterReader, extractChapterHeadings } from '../components/ChapterReader';
import { MermaidDiagram } from '../components/MermaidDiagram';
import { useCourse, useRecordQuiz, useSaveNotes, useSection, useUpdateTopic } from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';
import type { Topic } from '../types/curriculum';

export function ModuleLessonPage() {
  const { courseId = 'systems-2027', sectionId = 'sec-00' } = useParams();
  const navigate = useNavigate();

  const { data: courseData } = useCourse(courseId);
  const { data, isLoading, error } = useSection(sectionId);
  const updateTopic = useUpdateTopic();
  const saveNotes = useSaveNotes();
  const recordQuiz = useRecordQuiz();

  const { recordModuleVisit } = useTrackerStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [notesDraft, setNotesDraft] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    recordModuleVisit(courseId, sectionId);
    setMobileMenuOpen(false);
    setQuizOpen(false);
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

  if (isLoading) return <div className="page-container">Loading chapter...</div>;
  if (error || !data) return <div className="page-container">Failed to load chapter: {String(error)}</div>;

  const { section, topics, questions } = data;
  const allSections = courseData?.sections ?? [];
  const idx = allSections.findIndex((s) => s.id === section.id);
  const prevSec = idx > 0 ? allSections[idx - 1] : null;
  const nextSec = idx >= 0 && idx < allSections.length - 1 ? allSections[idx + 1] : null;

  const masteredCount = topics.filter((t) => t.status === 'mastered').length;
  const isChapterComplete = topics.length > 0 && masteredCount === topics.length;
  const isFlaggedRefresh = topics.some((t) => t.status === 'forgot');
  const isNotesDirty = notesDraft !== (section.userNotes ?? '');
  const headings = extractChapterHeadings(section.deepDiveMd);

  const handleToggleTopic = (topic: Topic) => {
    const nextStatus = topic.status === 'mastered' ? 'not_started' : 'mastered';
    updateTopic.mutate({
      topicId: topic.id,
      sectionId: section.id,
      courseKey: courseId,
      status: nextStatus,
      confidence: nextStatus === 'mastered' ? 5 : 2,
    });
  };

  const handleCompleteChapterAndNext = () => {
    for (const t of topics) {
      if (t.status !== 'mastered') {
        updateTopic.mutate({
          topicId: t.id,
          sectionId: section.id,
          courseKey: courseId,
          status: 'mastered',
          confidence: 5,
        });
      }
    }
    if (nextSec) {
      navigate(`/courses/${courseId}/learn/${nextSec.id}`);
    }
  };

  const handleToggleRefresh = () => {
    const nextStatus = isFlaggedRefresh ? 'learning' : 'forgot';
    if (topics[0]) {
      updateTopic.mutate({
        topicId: topics[0].id,
        sectionId: section.id,
        courseKey: courseId,
        status: nextStatus,
        confidence: nextStatus === 'forgot' ? 1 : 3,
      });
    }
  };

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
          {courseData?.course.title ?? 'Chapters'} ({allSections.length})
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

      {/* Mobile Compact Chapter Switcher */}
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

      <div className="page-container page-with-toc">
        <div className="chapter-main-col">
          <div className="section-header">
            <div>
              <div className="eyebrow">
                <Link to="/">Courses</Link> / <Link to={`/courses/${courseId}`}>{courseId}</Link> / Chapter {section.orderIndex}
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

          {/* 1. Architecture Diagram */}
          {section.mermaidDiagram && (
            <MermaidDiagram chart={section.mermaidDiagram} title="System Diagram" />
          )}

          {/* Mobile/Tablet Collapsible Chapter Index */}
          <div className="chapter-toc-mobile-slot">
            <ChapterIndex
              headings={headings}
              topics={topics}
              onToggleTopic={handleToggleTopic}
            />
          </div>

          {/* 2. Pure Book-Style Chapter Prose */}
          <div className="card chapter-card" style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--border)' }}>
              <BookOpen size={16} color="var(--accent)" />
              <span className="kpi-label" style={{ margin: 0 }}>Chapter Reading</span>
            </div>

            <ChapterReader content={section.deepDiveMd} />

            {section.stackTieIn && (
              <div className="chapter-callout" style={{ marginTop: 18 }}>
                <strong>Where This Connects to Real Engineering:</strong> {section.stackTieIn}
              </div>
            )}

            {section.cliWarmup && (
              <div className="warmup-bar" title="Try it locally">
                <Terminal size={14} color="var(--accent)" style={{ flexShrink: 0 }} />
                <span>{section.cliWarmup}</span>
              </div>
            )}

            {/* Clean Chapter Completion Footer */}
            <div className="chapter-completion-bar">
              <button
                className={`btn btn-sm ${isFlaggedRefresh ? 'status-btn active-forgot' : ''}`}
                onClick={handleToggleRefresh}
              >
                <RefreshCw size={14} /> {isFlaggedRefresh ? 'Flagged for Review' : 'Flag for Review'}
              </button>

              <button
                className="btn btn-primary btn-sm"
                onClick={handleCompleteChapterAndNext}
              >
                <CheckCircle2 size={14} />
                {isChapterComplete
                  ? nextSec
                    ? 'Completed · Next Chapter →'
                    : 'Chapter Completed'
                  : nextSec
                    ? 'Complete Chapter & Next →'
                    : 'Mark Chapter Complete'}
              </button>
            </div>
          </div>

          {/* 3. Optional Collapsible Applied Check (Never Interrupts Reading) */}
          {questions.length > 0 && (
            <div className="card" style={{ marginBottom: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <HelpCircle size={16} color="var(--accent)" />
                  <strong>Test Yourself ({questions.length} Applied Scenarios)</strong>
                  {section.quizTotal > 0 && (
                    <span className="badge badge-mastered">
                      Best: {section.quizBestScore}/{section.quizTotal}
                    </span>
                  )}
                </div>
                <button className="btn btn-sm" onClick={() => setQuizOpen((v) => !v)}>
                  {quizOpen ? 'Hide Check' : 'Start Check'}
                </button>
              </div>

              {quizOpen && (
                <div style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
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
                        Retry Check
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 4. Personal Notes */}
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="kpi-label">Your Chapter Notes</span>
              {savedNotice && <span style={{ fontSize: '0.78rem', color: 'var(--status-mastered)' }}>{savedNotice}</span>}
            </div>
            <textarea
              className="notes-textarea"
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              placeholder="Write down key takeaways, mental models, or questions in your own words..."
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

        {/* Desktop Floating Right-Side Index */}
        <ChapterIndex
          headings={headings}
          topics={topics}
          onToggleTopic={handleToggleTopic}
        />
      </div>
    </div>
  );
}
