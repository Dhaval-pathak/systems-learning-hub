import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../api/client';
import type {
  AuthState,
  Course,
  CourseBundle,
  CourseDetail,
  ExportBundle,
  SectionDetail,
  TopicStatus,
} from '../types/curriculum';

export const roadmapKeys = {
  auth: ['auth'] as const,
  courses: ['courses'] as const,
  course: (idOrSlug: string) => ['course', idOrSlug] as const,
  section: (id: string) => ['section', id] as const,
};

export function useAuthState() {
  return useQuery<AuthState>({
    queryKey: roadmapKeys.auth,
    queryFn: () => apiClient.getAuthState(),
    staleTime: 30_000,
  });
}

export function useOwnerLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (password: string) => apiClient.loginOwner(password),
    onSuccess: (nextAuth) => {
      qc.setQueryData(roadmapKeys.auth, nextAuth);
      qc.invalidateQueries({ queryKey: roadmapKeys.courses });
      qc.invalidateQueries({ queryKey: ['course'] });
      qc.invalidateQueries({ queryKey: ['section'] });
    },
  });
}

export function useOwnerLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => apiClient.logoutOwner(),
    onSuccess: (nextAuth) => {
      qc.setQueryData(roadmapKeys.auth, nextAuth);
      qc.invalidateQueries({ queryKey: roadmapKeys.courses });
      qc.invalidateQueries({ queryKey: ['course'] });
      qc.invalidateQueries({ queryKey: ['section'] });
    },
  });
}

export function useForceSync() {
  return useMutation({
    mutationFn: () => apiClient.forceSync(),
  });
}

export function useCourses() {
  return useQuery<Course[]>({
    queryKey: roadmapKeys.courses,
    queryFn: () => apiClient.listCourses(),
    staleTime: 10_000,
  });
}

export function useCourse(idOrSlug: string | undefined) {
  return useQuery<CourseDetail>({
    queryKey: roadmapKeys.course(idOrSlug ?? ''),
    queryFn: () => apiClient.getCourse(idOrSlug!),
    enabled: Boolean(idOrSlug),
    staleTime: 10_000,
  });
}

export function useSection(sectionId: string | undefined) {
  return useQuery<SectionDetail>({
    queryKey: roadmapKeys.section(sectionId ?? ''),
    queryFn: () => apiClient.getSection(sectionId!),
    enabled: Boolean(sectionId),
    staleTime: 10_000,
  });
}

export function useUpdateTopic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: {
      topicId: string;
      sectionId: string;
      courseKey?: string;
      status: TopicStatus;
      confidence: number;
    }) => apiClient.updateTopic(vars.topicId, vars.status, vars.confidence),
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: roadmapKeys.section(vars.sectionId) });
      const prevSec = qc.getQueryData<SectionDetail>(roadmapKeys.section(vars.sectionId));
      if (prevSec) {
        qc.setQueryData<SectionDetail>(roadmapKeys.section(vars.sectionId), {
          ...prevSec,
          topics: prevSec.topics.map((t) =>
            t.id === vars.topicId
              ? { ...t, status: vars.status, confidence: vars.confidence }
              : t
          ),
        });
      }
      if (vars.courseKey) {
        const prevCourse = qc.getQueryData<CourseDetail>(roadmapKeys.course(vars.courseKey));
        if (prevCourse) {
          qc.setQueryData<CourseDetail>(roadmapKeys.course(vars.courseKey), {
            ...prevCourse,
            sections: prevCourse.sections.map((s) =>
              s.id === vars.sectionId
                ? {
                    ...s,
                    topics: s.topics?.map((t) =>
                      t.id === vars.topicId
                        ? { ...t, status: vars.status, confidence: vars.confidence }
                        : t
                    ),
                  }
                : s
            ),
          });
        }
      }
      return { prevSec };
    },
    onError: (_err, vars, ctx) => {
      if (ctx?.prevSec) qc.setQueryData(roadmapKeys.section(vars.sectionId), ctx.prevSec);
    },
    onSettled: (_data, _err, vars) => {
      qc.invalidateQueries({ queryKey: roadmapKeys.courses });
      qc.invalidateQueries({ queryKey: ['course'] });
      qc.invalidateQueries({ queryKey: roadmapKeys.section(vars.sectionId) });
    },
  });
}

export function useSaveNotes() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { sectionId: string; userNotes: string }) =>
      apiClient.saveNotes(vars.sectionId, vars.userNotes),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: roadmapKeys.section(vars.sectionId) });
      qc.invalidateQueries({ queryKey: ['course'] });
    },
  });
}

export function useRecordQuiz() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (vars: { sectionId: string; score: number; total: number }) =>
      apiClient.recordQuiz(vars.sectionId, vars.score, vars.total),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: roadmapKeys.section(vars.sectionId) });
      qc.invalidateQueries({ queryKey: ['course'] });
    },
  });
}

export function useImportCourse() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bundle: CourseBundle) => apiClient.importCourse(bundle),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: roadmapKeys.courses });
      qc.invalidateQueries({ queryKey: ['course'] });
    },
  });
}

export function useImportBackup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (bundle: ExportBundle) => apiClient.importBundle(bundle),
    onSuccess: () => {
      qc.invalidateQueries();
    },
  });
}
