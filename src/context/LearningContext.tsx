import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PythonModule,
  RecentLessonVisit,
  UserProgressState,
} from '@/src/types/curriculum';
import { MODULES } from '@/src/data/modules';

const STORAGE_KEY = 'python_world_progress_v1';

const EMPTY_PROGRESS: UserProgressState = {
  startedLessonIds: [],
  completedLessonIds: [],
  completedExerciseIds: [],
  recentlyVisited: [],
  lastVisited: null,
  assessmentAttempts: {},
  activityDates: [],
};

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeStreakDays(dates: string[]): number {
  if (dates.length === 0) return 0;
  const uniqueSet = new Set(dates);
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  const cursorStr: string | null = uniqueSet.has(today)
    ? today
    : uniqueSet.has(yesterday)
    ? yesterday
    : null;

  if (!cursorStr) return 0;

  let streak = 0;
  const cursor = new Date(`${cursorStr}T12:00:00`);
  while (true) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, '0');
    const d = String(cursor.getDate()).padStart(2, '0');
    const key = `${y}-${m}-${d}`;
    if (!uniqueSet.has(key)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function loadStoredProgress(): UserProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    return {
      startedLessonIds: Array.isArray(parsed.startedLessonIds) ? parsed.startedLessonIds : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      completedExerciseIds: [],
      recentlyVisited: Array.isArray(parsed.recentlyVisited) ? parsed.recentlyVisited : [],
      lastVisited: parsed.lastVisited || null,
      assessmentAttempts: {},
      activityDates: Array.isArray(parsed.activityDates) ? parsed.activityDates : [],
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export interface ModuleProgressSummary {
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  completionPct: number;
  status: 'Not Started' | 'In Progress' | 'Completed';
}

export interface OverallProgressStats {
  totalModules: number;
  totalLessons: number;
  completedLessons: number;
  startedLessons: number;
  completedModules: number;
  completionPct: number;
  streakDays: number;
}

interface LearningContextValue {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  progress: UserProgressState;
  overallStats: OverallProgressStats;
  getModuleProgress: (mod: PythonModule) => ModuleProgressSummary;
  recordLessonVisit: (moduleId: string, lessonId: string, title: string, moduleTitle: string) => void;
  toggleLessonComplete: (lessonId: string) => void;
  resetAllProgress: () => void;
}

const LearningContext = createContext<LearningContextValue | undefined>(undefined);

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgressState>(() => loadStoredProgress());

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    document.body.className = 'bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-blue-600/15 selection:text-blue-900';
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore storage quota failures
    }
  }, [progress]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const recordLessonVisit = useCallback(
    (moduleId: string, lessonId: string, title: string, moduleTitle: string) => {
      const today = getTodayDateString();
      const nowIso = new Date().toISOString();
      setProgress((prev) => {
        const started = prev.startedLessonIds.includes(lessonId)
          ? prev.startedLessonIds
          : [...prev.startedLessonIds, lessonId];
        const visit: RecentLessonVisit = {
          moduleId,
          lessonId,
          title,
          moduleTitle,
          visitedAt: nowIso,
        };
        const filteredRecent = prev.recentlyVisited.filter((r) => r.lessonId !== lessonId);
        const nextRecent = [visit, ...filteredRecent].slice(0, 6);
        const nextDates = prev.activityDates.includes(today)
          ? prev.activityDates
          : [...prev.activityDates, today];

        return {
          ...prev,
          startedLessonIds: started,
          recentlyVisited: nextRecent,
          lastVisited: { moduleId, lessonId },
          activityDates: nextDates,
        };
      });
    },
    []
  );

  const toggleLessonComplete = useCallback((lessonId: string) => {
    const today = getTodayDateString();
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(lessonId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId];
      const startedLessonIds = prev.startedLessonIds.includes(lessonId)
        ? prev.startedLessonIds
        : [...prev.startedLessonIds, lessonId];
      const activityDates = prev.activityDates.includes(today)
        ? prev.activityDates
        : [...prev.activityDates, today];

      return {
        ...prev,
        startedLessonIds,
        completedLessonIds,
        activityDates,
      };
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const getModuleProgress = useCallback(
    (mod: PythonModule): ModuleProgressSummary => {
      const totalLessons = mod.lessons.length;
      const completedLessons = mod.lessons.filter((l) =>
        progress.completedLessonIds.includes(l.id)
      ).length;
      const startedLessons = mod.lessons.filter((l) =>
        progress.startedLessonIds.includes(l.id)
      ).length;
      const completionPct =
        totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

      let status: ModuleProgressSummary['status'] = 'Not Started';
      if (totalLessons > 0 && completedLessons === totalLessons) {
        status = 'Completed';
      } else if (completedLessons > 0 || startedLessons > 0) {
        status = 'In Progress';
      }

      return {
        totalLessons,
        completedLessons,
        startedLessons,
        completionPct,
        status,
      };
    },
    [progress.completedLessonIds, progress.startedLessonIds]
  );

  const overallStats = useMemo<OverallProgressStats>(() => {
    const allLessons = MODULES.flatMap((m) => m.lessons);
    const totalModules = MODULES.length;
    const totalLessons = allLessons.length;
    const completedLessons = allLessons.filter((l) =>
      progress.completedLessonIds.includes(l.id)
    ).length;
    const startedLessons = allLessons.filter((l) =>
      progress.startedLessonIds.includes(l.id)
    ).length;
    const completedModules = MODULES.filter(
      (m) => m.lessons.length > 0 && m.lessons.every((l) => progress.completedLessonIds.includes(l.id))
    ).length;
    const completionPct =
      totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    return {
      totalModules,
      totalLessons,
      completedLessons,
      startedLessons,
      completedModules,
      completionPct,
      streakDays: computeStreakDays(progress.activityDates),
    };
  }, [progress]);

  return (
    <LearningContext.Provider
      value={{
        searchOpen,
        setSearchOpen,
        progress,
        overallStats,
        getModuleProgress,
        recordLessonVisit,
        toggleLessonComplete,
        resetAllProgress,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) {
    throw new Error('useLearning must be used within LearningProvider');
  }
  return ctx;
}
