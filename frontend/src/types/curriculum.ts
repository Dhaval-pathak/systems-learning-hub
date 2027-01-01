export type TopicStatus = 'not_started' | 'forgot' | 'learning' | 'mastered';
export type ThemeMode = 'dark' | 'light';

export interface AuthState {
  backendReachable: boolean;
  authenticated: boolean;
  role: 'owner' | 'guest';
  authConfigured: boolean;
  gistSyncEnabled: boolean;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  sourceUrl: string;
  level: string;
  orderIndex: number;
  modulesCount: number;
  topicsTotal: number;
  topicsMastered: number;
  topicsForgot: number;
}

export interface Topic {
  id: string;
  sectionId: string;
  orderIndex: number;
  title: string;
  summary: string;
  keyDetails: string;
  prodFailure: string;
  codeSnippet?: string;
  codeLang?: string;
  status: TopicStatus;
  confidence: number;
  updatedAt: string;
}

export interface Section {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  timeRange: string;
  subtitle: string;
  mentalModel: string;
  mentalModelBullets: string[];
  mermaidDiagram: string;
  connectionHint?: string;
  cliWarmup?: string;
  deepDiveMd: string;
  stackTieIn: string;
  userNotes: string;
  quizBestScore: number;
  quizTotal: number;
  updatedAt: string;
  topics?: Topic[];
}

export interface QuizQuestion {
  id: string;
  sectionId: string;
  orderIndex: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseDetail {
  course: Course;
  sections: Section[];
}

export interface SectionDetail {
  section: Section;
  topics: Topic[];
  questions: QuizQuestion[];
}

export interface CourseBundle {
  course: Partial<Course> & { id: string; title: string };
  sections: Section[];
  questions: QuizQuestion[];
}

export interface ExportBundle {
  version: string;
  exportedAt: string;
  courses?: CourseBundle[];
  topics: { id: string; status: TopicStatus; confidence: number }[];
  notes: { id: string; userNotes: string; quizBestScore: number; quizTotal: number }[];
}

export type StorageBackendMode = 'owner-sqlite' | 'guest-local' | 'static-local';
