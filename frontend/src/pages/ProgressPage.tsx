import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, RefreshCw, Upload } from 'lucide-react';
import { apiClient } from '../api/client';
import {
  useAuthState,
  useCourse,
  useCourses,
  useForceSync,
  useImportBackup,
  useUpdateTopic,
} from '../hooks/useRoadmap';
import { useTrackerStore } from '../store/useTrackerStore';
import type { ExportBundle } from '../types/curriculum';

export function ProgressPage() {
  const { data: auth } = useAuthState();
  const syncMutation = useForceSync();

  const { data: courses } = useCourses();
  const activeSlug = useTrackerStore((s) => s.lastCourseSlug) || courses?.[0]?.slug || 'systems-2027';
  const visitedModules = useTrackerStore((s) => s.visitedModules);
  const { data: courseDetail } = useCourse(activeSlug);
  const updateTopic = useUpdateTopic();
  const importBackup = useImportBackup();

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [syncMsg, setSyncMsg] = useState('');

  const sections = courseDetail?.sections ?? [];
  const allTopics = sections.flatMap((s) =>
    (s.topics ?? []).map((t) => ({ ...t, sectionTitle: s.title }))
  );

  const masteredCount = allTopics.filter((t) => t.status === 'mastered').length;
  const learningCount = allTopics.filter((t) => t.status === 'learning').length;
  const forgotTopics = allTopics.filter((t) => t.status === 'forgot');
  const masteryPct = allTopics.length ? Math.round((masteredCount / allTopics.length) * 100) : 0;

  const quizzesPassed = sections.filter((s) => s.quizTotal > 0 && s.quizBestScore >= 4).length;

  const handleManualSync = () => {
    syncMutation.mutate(undefined, {
      onSuccess: () => setSyncMsg('Progress synced.'),
      onError: (err) => setSyncMsg(`Sync failed: ${err instanceof Error ? err.message : String(err)}`),
    });
  };

  const handleExport = async () => {
    const bundle = await apiClient.exportBundle();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learning-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSyncMsg('Backup downloaded.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as ExportBundle;
      importBackup.mutate(parsed, {
        onSuccess: () => setSyncMsg('Progress restored from backup.'),
      });
    } catch {
      setSyncMsg('Invalid backup JSON.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="page-wide">
      <div className="section-header">
        <div>
          <div className="eyebrow">PROGRESS TRACKER</div>
          <h1 className="page-title">Mastery &amp; Gap Queue</h1>
          <p className="page-subtitle">
            Track mastery across modules, drill topics needing a refresh, and export backups.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {auth?.authenticated && auth.gistSyncEnabled && (
            <button className="btn btn-sm" onClick={handleManualSync} disabled={syncMutation.isPending}>
              <RefreshCw size={14} /> {syncMutation.isPending ? 'Syncing...' : 'Sync'}
            </button>
          )}
          <button className="btn btn-sm" onClick={handleExport}>
            <Download size={14} /> Export
          </button>
          <button className="btn btn-sm" onClick={() => fileRef.current?.click()}>
            <Upload size={14} /> Import
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            style={{ display: 'none' }}
            onChange={handleImport}
          />
        </div>
      </div>

      {syncMsg && (
        <div className="card" style={{ marginBottom: 16, borderColor: 'var(--accent-teal)' }}>
          {syncMsg}
        </div>
      )}

      <div className="kpi-grid">
        <div className="card">
          <div className="kpi-label">Overall Mastery</div>
          <div className="kpi-value">{masteryPct}%</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {masteredCount} of {allTopics.length} topics mastered
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Need Refresh</div>
          <div className="kpi-value" style={{ color: 'var(--status-forgot)' }}>
            {forgotTopics.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {learningCount} actively learning
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Quizzes Cleared (&ge;4/5)</div>
          <div className="kpi-value" style={{ color: 'var(--status-mastered)' }}>
            {quizzesPassed} / {sections.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            5 questions per module
          </div>
        </div>
        <div className="card">
          <div className="kpi-label">Modules Visited</div>
          <div className="kpi-value">{visitedModules.length}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Tracked automatically
          </div>
        </div>
      </div>

      {/* Need Refresh Drill Queue */}
      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <RefreshCw size={16} color="var(--status-forgot)" />
            <strong>Need Refresh Queue ({forgotTopics.length})</strong>
          </div>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Topics flagged as Need Refresh appear here
          </span>
        </div>

        {forgotTopics.length === 0 ? (
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>
            No topics flagged as Need Refresh yet. Open any module and flag rusty concepts!
          </div>
        ) : (
          forgotTopics.map((t) => (
            <div key={t.id} className="subtopic-row">
              <div className="subtopic-head">
                <div>
                  <div style={{ fontWeight: 600 }}>{t.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{t.sectionTitle}</div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-sm"
                    onClick={() =>
                      updateTopic.mutate({
                        topicId: t.id,
                        sectionId: t.sectionId,
                        courseKey: activeSlug,
                        status: 'mastered',
                        confidence: 5,
                      })
                    }
                  >
                    Mark Mastered
                  </button>
                  <Link
                    to={`/courses/${activeSlug}/learn/${t.sectionId}`}
                    className="btn btn-primary btn-sm"
                  >
                    Study <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Module Breakdown Table */}
      <div className="card">
        <div className="kpi-label" style={{ marginBottom: 10 }}>Module Mastery &amp; Quiz Scores</div>
        {sections.map((s) => {
          const ts = s.topics ?? [];
          const m = ts.filter((t) => t.status === 'mastered').length;
          const pct = ts.length ? Math.round((m / ts.length) * 100) : 0;

          return (
            <div key={s.id} className="subtopic-row">
              <div className="subtopic-head">
                <Link
                  to={`/courses/${activeSlug}/learn/${s.id}`}
                  style={{ fontWeight: 600, color: 'var(--text-primary)' }}
                >
                  {s.title}
                </Link>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <span>{m}/{ts.length} ({pct}%)</span>
                  <span className="badge badge-not_started">
                    Quiz: {s.quizTotal > 0 ? `${s.quizBestScore}/${s.quizTotal}` : '—'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
