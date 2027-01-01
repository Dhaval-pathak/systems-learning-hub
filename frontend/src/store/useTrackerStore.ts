import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode, TopicStatus } from '../types/curriculum';

export type TopicFilter = 'all' | TopicStatus;

interface TrackerUIState {
  theme: ThemeMode;
  activeFilter: TopicFilter;
  searchOpen: boolean;
  lastCourseSlug: string;
  lastSectionByCourse: Record<string, string>;
  expandedDeepDive: Record<string, boolean>;
  visitedModules: string[];

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setActiveFilter: (filter: TopicFilter) => void;
  setSearchOpen: (open: boolean) => void;
  recordModuleVisit: (courseSlug: string, sectionId: string) => void;
  toggleDeepDive: (sectionId: string) => void;
}

export const useTrackerStore = create<TrackerUIState>()(
  persist(
    (set) => ({
      theme: 'dark',
      activeFilter: 'all',
      searchOpen: false,
      lastCourseSlug: 'systems-2027',
      lastSectionByCourse: { 'systems-2027': 'sec-00' },
      expandedDeepDive: {},
      visitedModules: [],

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setActiveFilter: (activeFilter) => set({ activeFilter }),
      setSearchOpen: (searchOpen) => set({ searchOpen }),
      recordModuleVisit: (courseSlug, sectionId) =>
        set((state) => ({
          lastCourseSlug: courseSlug,
          lastSectionByCourse: {
            ...state.lastSectionByCourse,
            [courseSlug]: sectionId,
          },
          visitedModules: state.visitedModules.includes(sectionId)
            ? state.visitedModules
            : [...state.visitedModules, sectionId],
        })),
      toggleDeepDive: (sectionId) =>
        set((state) => ({
          expandedDeepDive: {
            ...state.expandedDeepDive,
            [sectionId]: !state.expandedDeepDive[sectionId],
          },
        })),
    }),
    {
      name: 'godlevel_tracker_zustand_v2',
      partialize: (state) => ({
        theme: state.theme,
        activeFilter: state.activeFilter,
        lastCourseSlug: state.lastCourseSlug,
        lastSectionByCourse: state.lastSectionByCourse,
        expandedDeepDive: state.expandedDeepDive,
        visitedModules: state.visitedModules,
      }),
    }
  )
);
