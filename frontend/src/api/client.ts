import { SEED_COURSES, SEED_QUESTIONS, SEED_SECTIONS } from '../data/curriculumSeed';
import type {
  AuthState,
  Course,
  CourseBundle,
  CourseDetail,
  ExportBundle,
  QuizQuestion,
  Section,
  SectionDetail,
  StorageBackendMode,
  Topic,
  TopicStatus,
} from '../types/curriculum';

const STORAGE_KEY = 'god_level_systems_tracker_v2';

interface LocalState {
  topicStates: Record<string, { status: TopicStatus; confidence: number; updatedAt: string }>;
  sectionNotes: Record<string, { userNotes: string; quizBestScore: number; quizTotal: number; updatedAt: string }>;
  customCourses: Course[];
  customSections: Section[];
  customQuestions: QuizQuestion[];
}

function loadLocalState(): LocalState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalState>;
      return {
        topicStates: parsed.topicStates ?? {},
        sectionNotes: parsed.sectionNotes ?? {},
        customCourses: parsed.customCourses ?? [],
        customSections: parsed.customSections ?? [],
        customQuestions: parsed.customQuestions ?? [],
      };
    }
  } catch {
    // ignore corrupted localStorage
  }
  return {
    topicStates: {},
    sectionNotes: {},
    customCourses: [],
    customSections: [],
    customQuestions: [],
  };
}

function saveLocalState(state: LocalState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function overlayLocalProgress(baseCourses: Course[], baseSections: Section[]) {
  const st = loadLocalState();
  const allCourses = [...baseCourses];
  for (const cc of st.customCourses) {
    if (!allCourses.some((c) => c.id === cc.id)) allCourses.push(cc);
  }
  const allSections = [...baseSections];
  for (const cs of st.customSections) {
    if (!allSections.some((s) => s.id === cs.id)) allSections.push(cs);
  }

  const hydratedSections = allSections.map((sec) => {
    const noteOverride = st.sectionNotes[sec.id];
    const topics = (sec.topics ?? []).map((t) => {
      const ts = st.topicStates[t.id];
      return ts ? { ...t, status: ts.status, confidence: ts.confidence, updatedAt: ts.updatedAt } : t;
    });
    return {
      ...sec,
      userNotes: noteOverride?.userNotes ?? sec.userNotes,
      quizBestScore: noteOverride?.quizBestScore ?? sec.quizBestScore,
      quizTotal: noteOverride?.quizTotal ?? sec.quizTotal,
      updatedAt: noteOverride?.updatedAt ?? sec.updatedAt,
      topics,
    };
  });

  const hydratedCourses: Course[] = allCourses.map((c) => {
    const secs = hydratedSections.filter((s) => s.courseId === c.id);
    const topics = secs.flatMap((s) => s.topics ?? []);
    return {
      ...c,
      modulesCount: secs.length,
      topicsTotal: topics.length,
      topicsMastered: topics.filter((t) => t.status === 'mastered').length,
      topicsForgot: topics.filter((t) => t.status === 'forgot').length,
    };
  });

  return {
    courses: hydratedCourses,
    sections: hydratedSections,
    questions: [...SEED_QUESTIONS, ...st.customQuestions],
  };
}

class TrackerClient {
  private cachedAuth: AuthState | null = null;

  async getAuthState(forceRefresh = false): Promise<AuthState> {
    if (this.cachedAuth && !forceRefresh) return this.cachedAuth;
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 1600);
      const res = await fetch('/api/auth/me', {
        signal: controller.signal,
        credentials: 'include',
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated: boolean;
          role: 'owner' | 'guest';
          authConfigured: boolean;
          gistSyncEnabled: boolean;
        };
        this.cachedAuth = {
          backendReachable: true,
          authenticated: data.authenticated,
          role: data.role,
          authConfigured: data.authConfigured,
          gistSyncEnabled: data.gistSyncEnabled,
        };
        return this.cachedAuth;
      }
    } catch {
      // Static hosting mode (GitHub Pages / Vercel / Netlify)
    }
    this.cachedAuth = {
      backendReachable: false,
      authenticated: false,
      role: 'guest',
      authConfigured: false,
      gistSyncEnabled: false,
    };
    return this.cachedAuth;
  }

  getStorageMode(auth: AuthState | undefined): StorageBackendMode {
    if (!auth?.backendReachable) return 'static-local';
    return auth.authenticated ? 'owner-sqlite' : 'guest-local';
  }

  private async request<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers ?? {}),
      },
    });
    if (!res.ok) {
      let msg = `HTTP ${res.status}`;
      try {
        const errObj = (await res.json()) as { error?: string };
        if (errObj.error) msg = errObj.error;
      } catch {
        // ignore non-json error body
      }
      throw new Error(msg);
    }
    return (await res.json()) as T;
  }

  async loginOwner(password: string): Promise<AuthState> {
    await this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ password }),
    });
    return this.getAuthState(true);
  }

  async logoutOwner(): Promise<AuthState> {
    await this.request('/api/auth/logout', { method: 'POST' });
    return this.getAuthState(true);
  }

  async forceSync(): Promise<void> {
    await this.request('/api/sync', { method: 'POST' });
  }

  async listCourses(): Promise<Course[]> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      return this.request<Course[]>('/api/courses');
    }
    if (auth.backendReachable) {
      // Fetch public course catalog (including owner-published courses) and overlay guest localStorage.
      const serverCourses = await this.request<Course[]>('/api/courses');
      const details = await Promise.all(
        serverCourses.map((c) => this.request<CourseDetail>(`/api/courses/${encodeURIComponent(c.slug)}`))
      );
      const allSecs = details.flatMap((d) => d.sections);
      return overlayLocalProgress(serverCourses, allSecs).courses;
    }
    return overlayLocalProgress(SEED_COURSES, SEED_SECTIONS).courses;
  }

  async getCourse(idOrSlug: string): Promise<CourseDetail> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      return this.request<CourseDetail>(`/api/courses/${encodeURIComponent(idOrSlug)}`);
    }
    if (auth.backendReachable) {
      const serverDetail = await this.request<CourseDetail>(`/api/courses/${encodeURIComponent(idOrSlug)}`);
      const hydrated = overlayLocalProgress([serverDetail.course], serverDetail.sections);
      return {
        course: hydrated.courses[0],
        sections: hydrated.sections.sort((a, b) => a.orderIndex - b.orderIndex),
      };
    }
    const hydrated = overlayLocalProgress(SEED_COURSES, SEED_SECTIONS);
    const course = hydrated.courses.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
    if (!course) throw new Error('Course not found');
    return {
      course,
      sections: hydrated.sections
        .filter((s) => s.courseId === course.id)
        .sort((a, b) => a.orderIndex - b.orderIndex),
    };
  }

  async importCourse(bundle: CourseBundle): Promise<void> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      await this.request('/api/courses/import', {
        method: 'POST',
        body: JSON.stringify(bundle),
      });
      return;
    }
    const st = loadLocalState();
    const cId = bundle.course.id;
    const newCourse: Course = {
      id: cId,
      slug: bundle.course.slug || cId,
      title: bundle.course.title,
      description: bundle.course.description ?? '',
      sourceUrl: bundle.course.sourceUrl ?? '',
      level: bundle.course.level ?? 'Custom',
      orderIndex: bundle.course.orderIndex ?? st.customCourses.length + 1,
      modulesCount: bundle.sections.length,
      topicsTotal: 0,
      topicsMastered: 0,
      topicsForgot: 0,
    };
    st.customCourses = [...st.customCourses.filter((c) => c.id !== cId), newCourse];
    const newSecs = bundle.sections.map((s) => ({ ...s, courseId: cId }));
    const secIds = new Set(newSecs.map((s) => s.id));
    st.customSections = [...st.customSections.filter((s) => !secIds.has(s.id)), ...newSecs];
    const qIds = new Set((bundle.questions ?? []).map((q) => q.id));
    st.customQuestions = [
      ...st.customQuestions.filter((q) => !qIds.has(q.id)),
      ...(bundle.questions ?? []),
    ];
    saveLocalState(st);
  }

  async getSection(sectionId: string): Promise<SectionDetail> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      return this.request<SectionDetail>(`/api/sections/${encodeURIComponent(sectionId)}`);
    }
    if (auth.backendReachable) {
      const serverSec = await this.request<SectionDetail>(`/api/sections/${encodeURIComponent(sectionId)}`);
      const hydrated = overlayLocalProgress([], [{ ...serverSec.section, topics: serverSec.topics }]);
      const sec = hydrated.sections[0];
      return {
        section: sec,
        topics: sec.topics ?? [],
        questions: serverSec.questions,
      };
    }
    const hydrated = overlayLocalProgress(SEED_COURSES, SEED_SECTIONS);
    const sec = hydrated.sections.find((s) => s.id === sectionId);
    if (!sec) throw new Error('Section not found');
    return {
      section: sec,
      topics: sec.topics ?? [],
      questions: hydrated.questions.filter((q) => q.sectionId === sectionId),
    };
  }

  async updateTopic(topicId: string, status: TopicStatus, confidence: number): Promise<Topic> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      return this.request<Topic>(`/api/topics/${encodeURIComponent(topicId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, confidence }),
      });
    }
    const st = loadLocalState();
    st.topicStates[topicId] = { status, confidence, updatedAt: new Date().toISOString() };
    saveLocalState(st);
    return {
      id: topicId,
      sectionId: '',
      orderIndex: 0,
      title: '',
      summary: '',
      keyDetails: '',
      prodFailure: '',
      status,
      confidence,
      updatedAt: st.topicStates[topicId].updatedAt,
    };
  }

  async saveNotes(sectionId: string, userNotes: string): Promise<void> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      await this.request(`/api/sections/${encodeURIComponent(sectionId)}/notes`, {
        method: 'PUT',
        body: JSON.stringify({ userNotes }),
      });
      return;
    }
    const st = loadLocalState();
    const prev = st.sectionNotes[sectionId];
    st.sectionNotes[sectionId] = {
      userNotes,
      quizBestScore: prev?.quizBestScore ?? 0,
      quizTotal: prev?.quizTotal ?? 0,
      updatedAt: new Date().toISOString(),
    };
    saveLocalState(st);
  }

  async recordQuiz(sectionId: string, score: number, total: number): Promise<void> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      await this.request(`/api/sections/${encodeURIComponent(sectionId)}/quiz`, {
        method: 'POST',
        body: JSON.stringify({ score, total }),
      });
      return;
    }
    const st = loadLocalState();
    const prev = st.sectionNotes[sectionId];
    st.sectionNotes[sectionId] = {
      userNotes: prev?.userNotes ?? '',
      quizBestScore: Math.max(prev?.quizBestScore ?? 0, score),
      quizTotal: total,
      updatedAt: new Date().toISOString(),
    };
    saveLocalState(st);
  }

  async exportBundle(): Promise<ExportBundle> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      return this.request<ExportBundle>('/api/export');
    }
    const hydrated = overlayLocalProgress(SEED_COURSES, SEED_SECTIONS);
    return {
      version: '2.1',
      exportedAt: new Date().toISOString(),
      topics: hydrated.sections.flatMap((s) =>
        (s.topics ?? []).map((t) => ({ id: t.id, status: t.status, confidence: t.confidence }))
      ),
      notes: hydrated.sections.map((s) => ({
        id: s.id,
        userNotes: s.userNotes,
        quizBestScore: s.quizBestScore,
        quizTotal: s.quizTotal,
      })),
    };
  }

  async importBundle(bundle: ExportBundle): Promise<void> {
    const auth = await this.getAuthState();
    if (auth.backendReachable && auth.authenticated) {
      await this.request('/api/import', {
        method: 'POST',
        body: JSON.stringify(bundle),
      });
      return;
    }
    const st = loadLocalState();
    const now = new Date().toISOString();
    for (const t of bundle.topics ?? []) {
      st.topicStates[t.id] = { status: t.status, confidence: t.confidence, updatedAt: now };
    }
    for (const n of bundle.notes ?? []) {
      st.sectionNotes[n.id] = {
        userNotes: n.userNotes,
        quizBestScore: n.quizBestScore,
        quizTotal: n.quizTotal,
        updatedAt: now,
      };
    }
    saveLocalState(st);
  }
}

export const apiClient = new TrackerClient();
