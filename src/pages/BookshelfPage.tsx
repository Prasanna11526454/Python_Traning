import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Boxes,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  FileSpreadsheet,
  Flame,
  Layers,
  Play,
  Rocket,
  RotateCcw,
  Server,
  Sparkles,
  Table2,
  Terminal,
} from 'lucide-react';
import { MODULES } from '@/src/data/modules';
import { PythonModule } from '@/src/types/curriculum';
import { useLearning } from '@/src/context/LearningContext';

const MotionLink = motion.create(Link);

const ICON_MAP: Record<string, typeof Terminal> = {
  Terminal,
  Code2,
  Boxes,
  Table2,
  Cpu,
  BarChart3,
  Server,
  Database,
  FileSpreadsheet,
  Activity,
  Rocket,
};

const TOPIC_FILTERS = [
  { id: 'All', label: 'All 11 Books' },
  { id: 'Setup & Environment', label: 'Setup' },
  { id: 'Core Foundations', label: 'Python & OOP' },
  { id: 'Data & Analytics', label: 'Pandas, NumPy & Charts' },
  { id: 'APIs & Databases', label: 'Flask & SQL' },
  { id: 'Automation & Projects', label: 'Excel, Ops & Projects' },
];

const JEWEL_SPINE_SEQUENCE = [
  { spine: '#1A73E8', tint: '#E8F0FE' }, // Gemini Blue
  { spine: '#4285F4', tint: '#E8F0FE' }, // Google Blue
  { spine: '#5E5CE6', tint: '#EEF2FF' }, // Indigo
  { spine: '#0891B2', tint: '#ECFEFF' }, // Teal-Cyan
  { spine: '#059669', tint: '#ECFDF5' }, // Emerald
] as const;

const CASCADE_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const CASCADE_ITEM = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 260,
      damping: 24,
    },
  },
};

const KPI_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const KPI_CARD = {
  hidden: { opacity: 0, y: 16, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring' as const,
      stiffness: 260,
      damping: 22,
    },
  },
};

const CHIP_CONTAINER = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.06,
    },
  },
};

const CHIP_ITEM = {
  hidden: { opacity: 0, x: -10 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 300,
      damping: 24,
    },
  },
};

function AnimatedNumber({ value }: { value: number }) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(() => (shouldReduceMotion ? value : 0));

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplay(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, shouldReduceMotion]);

  return <>{display}</>;
}

type RolePathId = 'beginner' | 'it-ops' | 'data-analyst';

const LEARNING_PATHS: {
  id: RolePathId;
  title: string;
  subtitle: string;
  booksSummary: string;
  bookNumbers: number[];
  icon: typeof BookOpen;
  iconBg: string;
}[] = [
  {
    id: 'beginner',
    title: 'Complete Beginner',
    subtitle: 'Start from zero with syntax, logic, and OOP',
    booksSummary: 'Books 0, 1, 2 · Setup, Fundamentals, OOP',
    bookNumbers: [0, 1, 2],
    icon: BookOpen,
    iconBg: 'bg-blue-100/90 text-[#2563EB]',
  },
  {
    id: 'it-ops',
    title: 'IT Operations & Automation',
    subtitle: 'Monitor servers, parse logs, and automate reports',
    booksSummary: 'Books 0, 1, 6, 8, 9, 10 · Fundamentals, APIs, Excel/CSV, IT Ops, Projects',
    bookNumbers: [0, 1, 6, 8, 9, 10],
    icon: Server,
    iconBg: 'bg-indigo-100/90 text-[#4F46E5]',
  },
  {
    id: 'data-analyst',
    title: 'Data Analyst',
    subtitle: 'Analyze datasets, query SQL, and build charts',
    booksSummary: 'Books 0, 3, 4, 5, 7, 8 · Fundamentals, Pandas, NumPy, Charts, SQL, Excel',
    bookNumbers: [0, 3, 4, 5, 7, 8],
    icon: BarChart3,
    iconBg: 'bg-violet-100/90 text-[#7C3AED]',
  },
];

export function BookshelfPage() {
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { progress, overallStats, getModuleProgress, resetAllProgress } = useLearning();
  const [phaseFilter, setPhaseFilter] = useState<string>('All');
  const [selectedRoleId, setSelectedRoleId] = useState<RolePathId | null>(null);
  const [hoveredModule, setHoveredModule] = useState<PythonModule | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const activeRole = useMemo(
    () => LEARNING_PATHS.find((r) => r.id === selectedRoleId) || null,
    [selectedRoleId]
  );

  const filteredModules = useMemo(() => {
    if (phaseFilter === 'All') return MODULES;
    return MODULES.filter((m) => m.phase === phaseFilter);
  }, [phaseFilter]);

  const shelfRows = useMemo(() => {
    if (filteredModules.length <= 6) return [filteredModules];
    return [filteredModules.slice(0, 6), filteredModules.slice(6)];
  }, [filteredModules]);

  const continueTarget = useMemo(() => {
    if (progress.lastVisited) {
      const mod = MODULES.find((m) => m.id === progress.lastVisited?.moduleId);
      const lesson = mod?.lessons.find((l) => l.id === progress.lastVisited?.lessonId);
      if (mod && lesson) {
        return {
          module: mod,
          lesson,
          isResume: true,
        };
      }
    }
    const firstMod = MODULES[0];
    return {
      module: firstMod,
      lesson: firstMod.lessons[0],
      isResume: false,
    };
  }, [progress.lastVisited]);

  const continueModProg = getModuleProgress(continueTarget.module);

  const handleBookSelect = (mod: PythonModule) => {
    navigate(`/modules/${mod.id}`);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        variants={CASCADE_CONTAINER}
        initial="hidden"
        animate="visible"
        className="mx-auto max-w-[1440px]"
      >
        {/* Shelf Header + Shared-Element Filter Pills */}
        <motion.div
          variants={CASCADE_ITEM}
          className="flex flex-col gap-5 border-b border-slate-200/90 pb-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div>
            <div className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              IT Operations &amp; Enterprise Python Curriculum · 11 Modules
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {['3D', 'Python'].map((word, idx) => (
                <motion.span
                  key={word}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 280,
                    damping: 22,
                    delay: shouldReduceMotion ? 0 : idx * 0.065,
                  }}
                  className="mr-2.5 inline-block"
                >
                  {word}
                </motion.span>
              ))}
              <motion.span
                initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  type: 'spring',
                  stiffness: 280,
                  damping: 22,
                  delay: shouldReduceMotion ? 0 : 0.13,
                }}
                className="gemini-shimmer-text inline-block"
              >
                Modules
              </motion.span>
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">
              Point at any book to pull it forward. Click a book to open it, run real Python in the browser, and track your real learning progress.
            </p>
          </div>

          {/* Topic Filter with layoutId shared-element sliding pill */}
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#E5E7EB] bg-white p-1">
            {TOPIC_FILTERS.map((f) => {
              const active = phaseFilter === f.id;
              return (
                <motion.button
                  key={f.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    setPhaseFilter(f.id);
                    if (f.id !== 'All') setSelectedRoleId(null);
                  }}
                  className={`relative whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="shelf-topic-filter-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="gemini-gradient-bg gemini-shimmer-btn absolute inset-0 rounded-lg shadow-[0_4px_12px_rgba(26,115,232,0.22)]"
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Real Progress Dashboard Strip (Staggered Cascade) */}
        <motion.div
          variants={CASCADE_CONTAINER}
          className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12"
        >
          {/* Welcome + Continue Learning Shortcut */}
          <motion.div
            variants={CASCADE_ITEM}
            whileHover={{ y: -3 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="gemini-animated-border-outer rounded-2xl lg:col-span-5"
          >
            <div className="flex h-full flex-col justify-between gap-4 rounded-[15px] bg-white p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#1A73E8]">
                    <Sparkles className="animate-gemini-sparkle h-3.5 w-3.5 text-[#4285F4]" />
                    <span>{continueTarget.isResume ? 'Continue Learning' : 'Start Your Journey'}</span>
                  </span>
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setConfirmResetOpen(true)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset Progress</span>
                  </motion.button>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-slate-900">
                  {continueTarget.isResume
                    ? continueTarget.lesson.title
                    : 'Module 00: Introduction & Python Setup'}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  Module {String(continueTarget.module.number).padStart(2, '0')} ·{' '}
                  {continueTarget.module.title}
                </p>

                {/* Animated Gemini Gradient Progress Bar inside Continue Learning card */}
                <div className="mt-3.5">
                  <div className="flex items-center justify-between font-mono text-[11px] text-slate-600">
                    <span>Module Progress</span>
                    <span className="font-semibold tabular-nums text-slate-800">
                      {continueModProg.completedLessons}/{continueModProg.totalLessons} lessons ({continueModProg.completionPct}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 shadow-inner">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(continueModProg.completionPct, continueTarget.isResume ? 6 : 0)}%` }}
                      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      className="gemini-progress-fill h-full rounded-full"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <MotionLink
                  to={`/modules/${continueTarget.module.id}/learn/${continueTarget.lesson.id}`}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="gemini-gradient-bg gemini-continuous-shimmer inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(37,99,235,0.28)]"
                >
                  <Play className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">
                    {continueTarget.isResume ? 'Resume Lesson' : 'Start First Lesson'}
                  </span>
                </MotionLink>
                <MotionLink
                  to="/editor"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-600"
                >
                  <Code2 className="h-3.5 w-3.5 text-blue-600" />
                  <span>Open Code Editor</span>
                </MotionLink>
              </div>
            </div>
          </motion.div>

          {/* 4 Live Progress KPI Cards (Clean Pure Gemini White with Hairline #E5E7EB Borders) */}
          <motion.div
            variants={KPI_CONTAINER}
            className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7"
          >
            {/* Curriculum */}
            <motion.div
              variants={KPI_CARD}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:border-[#D2E3FC] hover:shadow-[0_10px_28px_rgba(26,115,232,0.09)]"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#E8F0FE] text-[#1A73E8]">
                  <BookOpen className="h-3.5 w-3.5" />
                </span>
                <span>Curriculum</span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-extrabold text-[#111827] tabular-nums">
                <AnimatedNumber value={overallStats.totalModules} />{' '}
                <span className="text-sm font-normal text-slate-600">Mods</span>
              </div>
              <div className="mt-1 font-mono text-[11px] font-semibold text-[#1A73E8] tabular-nums">
                <AnimatedNumber value={overallStats.totalLessons} /> Total Lessons
              </div>
            </motion.div>

            {/* Completed */}
            <motion.div
              variants={KPI_CARD}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:border-emerald-200 hover:shadow-[0_10px_28px_rgba(5,150,105,0.08)]"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                </span>
                <span>Completed</span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-extrabold text-[#111827] tabular-nums">
                <AnimatedNumber value={overallStats.completionPct} />%
              </div>
              <div className="mt-1 font-mono text-[11px] font-medium text-emerald-700 tabular-nums">
                <AnimatedNumber value={overallStats.completedLessons} />/{overallStats.totalLessons} lessons
              </div>
            </motion.div>

            {/* Streak */}
            <motion.div
              variants={KPI_CARD}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:border-amber-200 hover:shadow-[0_10px_28px_rgba(217,119,6,0.08)]"
            >
              <div className="flex items-center justify-between gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                    <Flame className="h-3.5 w-3.5" />
                  </span>
                  <span>Streak</span>
                </span>
                {overallStats.streakDays > 0 && (
                  <Sparkles
                    className="animate-gemini-sparkle h-3.5 w-3.5 text-amber-500"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="mt-2.5 font-display text-2xl font-extrabold text-[#111827] tabular-nums">
                <AnimatedNumber value={overallStats.streakDays} />{' '}
                {overallStats.streakDays === 1 ? 'Day' : 'Days'}
              </div>
              <div className="mt-1 font-mono text-[11px] font-medium text-amber-700">
                {overallStats.streakDays > 0 ? 'Active learning streak' : 'Open a lesson today'}
              </div>
            </motion.div>

            {/* Modules Done */}
            <motion.div
              variants={KPI_CARD}
              whileHover={{ y: -4 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-shadow hover:border-indigo-200 hover:shadow-[0_10px_28px_rgba(99,102,241,0.08)]"
            >
              <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-700">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Layers className="h-3.5 w-3.5" />
                </span>
                <span>Modules Done</span>
              </div>
              <div className="mt-2.5 font-display text-2xl font-extrabold text-[#111827] tabular-nums">
                <AnimatedNumber value={overallStats.completedModules} />/{overallStats.totalModules}
              </div>
              <div className="mt-1 font-mono text-[11px] font-medium text-indigo-700 tabular-nums">
                <AnimatedNumber value={overallStats.startedLessons} /> lessons visited
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Recently Visited Lessons Strip with Horizontal Stagger & Magnetic Slide */}
        {progress.recentlyVisited.length > 0 && (
          <motion.div
            variants={CASCADE_ITEM}
            className="gemini-card mt-4 rounded-2xl px-5 py-3.5"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                <Clock className="h-3.5 w-3.5 text-blue-600" />
                <span>Recently Visited:</span>
              </span>
              <motion.div
                variants={CHIP_CONTAINER}
                initial="hidden"
                animate="visible"
                className="flex flex-wrap gap-2"
              >
                {progress.recentlyVisited.slice(0, 4).map((item) => (
                  <MotionLink
                    key={item.lessonId}
                    variants={CHIP_ITEM}
                    to={`/modules/${item.moduleId}/learn/${item.lessonId}`}
                    whileHover={{ x: 3 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="group inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-xs transition-colors hover:border-blue-400 hover:text-blue-600"
                  >
                    <span className="max-w-[200px] truncate">{item.title}</span>
                    <ArrowRight className="h-3 w-3 text-blue-600 transition-transform duration-200 group-hover:translate-x-1" />
                  </MotionLink>
                ))}
              </motion.div>
            </div>
          </motion.div>
        )}

        {/* Compact 3-Card Learning Path Selector Right Above the 3D Bookshelf */}
        <motion.section
          variants={CASCADE_ITEM}
          aria-label="Learning Path Selector"
          className="mt-6"
        >
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                Choose Your Learning Path
              </span>
              <span className="text-xs text-slate-500">
                · Click a role to spotlight recommended books on the 3D shelf
              </span>
            </div>
            {activeRole && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setSelectedRoleId(null)}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-blue-200 bg-white px-2.5 py-1 text-xs font-semibold text-blue-700 shadow-xs transition-colors hover:border-blue-400 hover:bg-blue-50"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Clear Filter</span>
              </motion.button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {LEARNING_PATHS.map((role) => {
              const RoleIcon = role.icon;
              const isSelected = selectedRoleId === role.id;
              return (
                <motion.button
                  key={role.id}
                  type="button"
                  whileHover={{ y: -3, scale: 1.02 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                  onClick={() => {
                    setPhaseFilter('All');
                    setSelectedRoleId((prev) => (prev === role.id ? null : role.id));
                  }}
                  aria-pressed={isSelected}
                  className={`group relative flex flex-col justify-between rounded-2xl p-4 text-left transition-shadow ${
                    isSelected
                      ? 'gemini-feature-card shadow-[0_16px_38px_rgba(37,99,235,0.16)]'
                      : 'gemini-card hover:border-blue-300/80 hover:shadow-[0_12px_28px_rgba(37,99,235,0.08)]'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="role-active-ring"
                      transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                      className="pointer-events-none absolute -inset-[2px] rounded-[18px] ring-2 ring-blue-500/45 shadow-[0_0_24px_rgba(99,102,241,0.28)]"
                    />
                  )}

                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <motion.span
                        animate={
                          isSelected && !shouldReduceMotion
                            ? { scale: [1, 1.14, 1] }
                            : { scale: 1 }
                        }
                        transition={
                          isSelected && !shouldReduceMotion
                            ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                            : { duration: 0.2 }
                        }
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${role.iconBg}`}
                      >
                        <RoleIcon className="h-4 w-4" />
                      </motion.span>
                      <h3 className="font-display text-sm font-bold text-slate-900">
                        {role.title}
                      </h3>
                    </div>
                    {isSelected && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#2563EB]"
                      >
                        Spotlight
                      </motion.span>
                    )}
                  </div>

                  <p className="relative z-10 mt-2 text-xs leading-relaxed text-slate-600">
                    {role.subtitle}
                  </p>
                  <div className="relative z-10 mt-2.5 font-mono text-[11px] font-medium text-slate-500">
                    {role.booksSummary}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.section>

        {/* Book Info Strip */}
        <motion.div
          variants={CASCADE_ITEM}
          className="gemini-card mt-4 flex min-h-[60px] items-center justify-between gap-4 rounded-2xl px-5 py-3"
        >
          {hoveredModule ? (
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4">
              <span
                className="font-mono text-xs font-bold uppercase tracking-wider"
                style={{
                  color: JEWEL_SPINE_SEQUENCE[hoveredModule.number % JEWEL_SPINE_SEQUENCE.length].spine,
                }}
              >
                Module {String(hoveredModule.number).padStart(2, '0')} · {hoveredModule.phase} ·{' '}
                {hoveredModule.lessons.length}{' '}
                {hoveredModule.lessons.length === 1 ? 'Lesson' : 'Lessons'}
              </span>
              <span className="text-sm font-medium text-slate-800">
                {hoveredModule.tagline}
              </span>
            </div>
          ) : activeRole ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold uppercase tracking-wider text-blue-600">
                {activeRole.title} Path:
              </span>
              <span className="text-slate-700">
                Highlighting {activeRole.booksSummary}. Click any spotlighted book to start!
              </span>
            </div>
          ) : (
            <span className="text-xs text-slate-600">
              Move your mouse over any 3D book to preview its topics, or click to open it immediately.
            </span>
          )}
        </motion.div>

        {/* 3D Bookshelf Rows (Spring Physics + Role Spotlight Sync + 5-Color Jewel Spines) */}
        <div className="bookshelf-perspective relative mt-10 space-y-16">
          {shelfRows.map((rowModules, rowIndex) => (
            <div key={rowIndex} className="relative">
              <div className="flex flex-wrap items-end justify-center gap-x-2 gap-y-10 px-2 lg:flex-nowrap lg:gap-x-0 lg:-space-x-6 xl:-space-x-4">
                {rowModules.map((mod, bookIdx) => {
                  const Icon = ICON_MAP[mod.iconName] || Terminal;
                  const totalLessons = mod.lessons.length;
                  const modProg = getModuleProgress(mod);
                  const isHovered = hoveredModule?.id === mod.id;
                  const isRoleActive = activeRole !== null;
                  const isRoleMatch = isRoleActive && activeRole.bookNumbers.includes(mod.number);
                  const isRoleDimmed = isRoleActive && !isRoleMatch && !isHovered;
                  const isHoverDimmed = !isRoleActive && hoveredModule !== null && !isHovered;
                  const jewel = JEWEL_SPINE_SEQUENCE[mod.number % JEWEL_SPINE_SEQUENCE.length];

                  const targetY = isHovered ? -16 : isRoleMatch ? -10 : 0;
                  const targetZ = isHovered ? 78 : isRoleMatch ? 36 : 0;
                  const targetRotateY = isHovered ? -10 : isRoleMatch ? -14 : -22;
                  const targetScale = isHovered ? 1.05 : isRoleMatch ? 1.02 : 1;
                  const targetOpacity = isRoleDimmed ? 0.45 : isHoverDimmed ? 0.72 : 1;
                  const waveDelay = shouldReduceMotion ? 0 : (rowIndex * 6 + bookIdx) * 0.045;

                  return (
                    <motion.div
                      key={mod.id}
                      initial={shouldReduceMotion ? false : { opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 250,
                        damping: 22,
                        delay: waveDelay,
                      }}
                      style={{
                        zIndex: isHovered ? 40 : isRoleMatch ? 24 + bookIdx : 10 + bookIdx,
                        transformStyle: 'preserve-3d',
                      }}
                      className="relative shrink-0"
                    >
                      {/* Rising Floating Title Tooltip Above Hovered Book Spine */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.96 }}
                            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                            className="pointer-events-none absolute -top-11 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl border border-blue-200/90 bg-white/95 px-3 py-1.5 text-center shadow-[0_10px_28px_rgba(37,99,235,0.18)] backdrop-blur-md"
                          >
                            <span
                              className="mr-1.5 font-mono text-[10px] font-bold uppercase tracking-wider"
                              style={{ color: jewel.spine }}
                            >
                              {String(mod.number).padStart(2, '0')}
                            </span>
                            <span className="font-display text-xs font-bold text-slate-900">
                              {mod.title}
                            </span>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Gentle Ambient Breathing Float Layer for Active Learning Path Matches */}
                      <motion.div
                        animate={
                          isRoleMatch && !isHovered && !shouldReduceMotion
                            ? { y: [0, -5, 0] }
                            : { y: 0 }
                        }
                        transition={
                          isRoleMatch && !isHovered && !shouldReduceMotion
                            ? { duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: bookIdx * 0.12 }
                            : { duration: 0.25 }
                        }
                        style={{ transformStyle: 'preserve-3d' }}
                      >
                        <motion.button
                          type="button"
                          onClick={() => handleBookSelect(mod)}
                          onMouseEnter={() => setHoveredModule(mod)}
                          onMouseLeave={() =>
                            setHoveredModule((prev) => (prev?.id === mod.id ? null : prev))
                          }
                          onFocus={() => setHoveredModule(mod)}
                          initial={{ rotateY: -22 }}
                          animate={{
                            opacity: targetOpacity,
                            y: targetY,
                            z: targetZ,
                            rotateY: targetRotateY,
                            scale: targetScale,
                          }}
                          whileTap={{ scale: 0.97 }}
                          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                          style={{
                            transformStyle: 'preserve-3d',
                          }}
                          className="group relative h-[328px] w-[226px] cursor-pointer text-left focus:outline-none"
                          aria-label={`Open Module ${mod.number}: ${mod.title}`}
                        >
                      {/* Expanding Colored / Cobalt-Violet Spotlight Aura Behind Book */}
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          opacity: isHovered ? 0.7 : isRoleMatch ? 0.58 : 0,
                          scale: isHovered ? 1.08 : isRoleMatch ? 1.04 : 0.94,
                        }}
                        transition={{ duration: 0.25 }}
                        className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl blur-2xl"
                        style={{
                          background: isRoleMatch
                            ? 'radial-gradient(circle at 45% 45%, rgba(37, 99, 235, 0.52) 0%, rgba(124, 58, 237, 0.34) 55%, transparent 85%)'
                            : `radial-gradient(circle at 45% 45%, ${jewel.spine}66 0%, ${jewel.tint} 65%, transparent 85%)`,
                        }}
                      />

                      {/* Expanding Soft Colored Shelf Shadow Beneath Book */}
                      <motion.div
                        aria-hidden="true"
                        animate={{
                          scale: isHovered ? 1.15 : isRoleMatch ? 1.08 : 1,
                          opacity: isHovered ? 0.85 : isRoleMatch ? 0.72 : 0.45,
                        }}
                        transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                        className="pointer-events-none absolute -bottom-4 left-3 right-2 h-5 rounded-full blur-md"
                        style={{
                          background: isRoleMatch
                            ? 'radial-gradient(ellipse at center, rgba(99, 102, 241, 0.55) 0%, rgba(15,23,42,0.18) 65%, transparent 100%)'
                            : `radial-gradient(ellipse at center, ${jewel.spine}55 0%, rgba(15,23,42,0.18) 65%, transparent 100%)`,
                        }}
                      />

                      {/* 3D Physical Right Page-Block Edge */}
                      <div
                        className="book-page-edge pointer-events-none absolute bottom-1 right-0 top-1 w-6 rounded-r-sm border-y border-r border-slate-300/90 shadow-inner"
                        aria-hidden="true"
                      />

                      {/* Front 3D Premium Hardcover Edition */}
                      <div
                        className={`relative flex h-full w-full overflow-hidden rounded-r-xl rounded-l-sm border text-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),-12px_18px_32px_rgba(15,23,42,0.13)] backdrop-blur-sm transition-shadow duration-300 ${
                          isRoleMatch
                            ? 'border-blue-400/80'
                            : 'border-slate-200/90 group-hover:border-white'
                        }`}
                        style={{
                          background: `linear-gradient(148deg, #ffffff 0%, #f8fafc 46%, ${jewel.tint}99 100%)`,
                          boxShadow: isHovered
                            ? `inset 0 1px 0 rgba(255,255,255,0.98), -18px 28px 46px ${
                                isRoleMatch ? 'rgba(99, 102, 241, 0.32)' : `${jewel.spine}38`
                              }, 0 0 28px ${
                                isRoleMatch ? 'rgba(124, 58, 237, 0.28)' : `${jewel.spine}28`
                              }`
                            : isRoleMatch
                            ? 'inset 0 1px 0 rgba(255,255,255,0.98), -14px 22px 38px rgba(37, 99, 235, 0.22), 0 0 24px rgba(124, 58, 237, 0.24)'
                            : undefined,
                        }}
                      >
                        {/* Subtle Hardcover Diagonal Lighting Sheen */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/25 to-white/60 opacity-75"
                        />

                        {/* Curated 5-Color Jewel Spine with Top-to-Bottom Light Sheen & Crisp White Typography */}
                        <div
                          className="relative flex h-full w-10 shrink-0 flex-col items-center justify-between overflow-hidden py-4 text-white"
                          style={{ backgroundColor: jewel.spine }}
                        >
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0"
                            style={{
                              background:
                                'linear-gradient(180deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.03) 48%, rgba(15,23,42,0.18) 100%)',
                            }}
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-1 top-10 h-px bg-white/30"
                          />
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-1 bottom-10 h-px bg-white/30"
                          />

                          <span className="relative z-10 font-mono text-xs font-extrabold tracking-wider text-white">
                            {String(mod.number).padStart(2, '0')}
                          </span>
                          <span className="relative z-10 rotate-180 whitespace-nowrap font-mono text-[9px] font-semibold uppercase tracking-[0.2em] text-white/95 [writing-mode:vertical-rl]">
                            PYTHON WORLD
                          </span>
                          <Icon className="relative z-10 h-3.5 w-3.5 text-white/95" />
                        </div>

                        {/* Book Cover Body */}
                        <div className="relative flex flex-1 flex-col justify-between p-4">
                          <div
                            className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-30 blur-2xl transition-opacity duration-300 group-hover:opacity-60"
                            style={{ backgroundColor: jewel.spine }}
                          />

                          <div className="relative">
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className="font-mono text-[11px] font-bold uppercase tracking-wider"
                                style={{ color: jewel.spine }}
                              >
                                Module {String(mod.number).padStart(2, '0')}
                              </span>
                              <span className="font-mono text-[10px] font-bold text-slate-600 tabular-nums">
                                {modProg.completionPct}%
                              </span>
                            </div>

                            <div
                              className="mt-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/90 shadow-sm transition-transform duration-300 group-hover:scale-105"
                              style={{ backgroundColor: jewel.tint }}
                            >
                              <Icon className="h-5 w-5" style={{ color: jewel.spine }} />
                            </div>

                            <h2 className="mt-3 font-display text-base font-bold leading-snug text-slate-900">
                              {mod.title}
                            </h2>
                            <p className="mt-1.5 line-clamp-3 text-[11px] leading-relaxed text-slate-600">
                              {mod.tagline}
                            </p>
                          </div>

                          {/* Simple Bottom Info */}
                          <div className="relative space-y-1.5 border-t border-slate-200/80 pt-3">
                            <div className="flex items-center justify-between font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                              <span>
                                {totalLessons} {totalLessons === 1 ? 'Lesson' : 'Lessons'}
                              </span>
                              <span className="text-slate-500">{mod.estimatedTime}</span>
                            </div>
                            <div className="truncate font-mono text-[10px] text-slate-500">
                              {mod.sourceFiles[0]}
                            </div>
                          </div>
                        </div>
                      </div>
                        </motion.button>
                      </motion.div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Realistic Soft Ambient Shelf Plank Beneath the 3D Books */}
              <div className="relative mx-auto mt-4 max-w-5xl">
                <div className="h-4 rounded-full border border-white/90 bg-gradient-to-b from-white via-slate-100 to-slate-200/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_16px_34px_rgba(15,23,42,0.1)]" />
                <div
                  aria-hidden="true"
                  className="mx-auto h-3 w-[90%] rounded-full bg-slate-900/10 blur-md"
                />
              </div>
            </div>
          ))}
        </div>

        {/* All 11 Module Cards Grid */}
        <section className="mt-16 border-t border-slate-200/90 pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
                Module Directory &amp; Completion
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900">
                All Curriculum Modules ({filteredModules.length})
              </h2>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => {
              const Icon = ICON_MAP[mod.iconName] || Terminal;
              const modProg = getModuleProgress(mod);
              const firstLesson = mod.lessons[0];
              const jewel = JEWEL_SPINE_SEQUENCE[mod.number % JEWEL_SPINE_SEQUENCE.length];
              const statusColor =
                modProg.status === 'Completed'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : modProg.status === 'In Progress'
                  ? 'border-blue-200 bg-blue-50 text-blue-700'
                  : 'border-slate-200 bg-slate-100 text-slate-600';

              return (
                <motion.div
                  key={mod.id}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                  className="gemini-feature-card flex flex-col justify-between rounded-2xl p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/80 shadow-xs"
                          style={{ backgroundColor: jewel.tint }}
                        >
                          <Icon className="h-4 w-4" style={{ color: jewel.spine }} />
                        </span>
                        <span
                          className="font-mono text-xs font-bold uppercase tracking-wider"
                          style={{ color: jewel.spine }}
                        >
                          Module {String(mod.number).padStart(2, '0')}
                        </span>
                      </div>
                      <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${statusColor}`}>
                        {modProg.status}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                      {mod.title}
                    </h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {mod.tagline}
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-600">
                      <span>
                        {mod.lessons.length} {mod.lessons.length === 1 ? 'Topic' : 'Topics'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.difficulty}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.estimatedTime}</span>
                    </div>

                    {/* Sleek Animated Gradient Progress Bar */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between font-mono text-[11px] text-slate-600">
                        <span>Progress</span>
                        <span className="font-semibold tabular-nums text-slate-800">
                          {modProg.completedLessons}/{modProg.totalLessons} ({modProg.completionPct}%)
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 shadow-inner">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${modProg.completionPct}%` }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          className="gemini-progress-fill h-full rounded-full"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3.5">
                    <Link
                      to={`/modules/${mod.id}`}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Overview
                    </Link>
                    <MotionLink
                      to={`/modules/${mod.id}/learn/${firstLesson.id}`}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                      className="gemini-gradient-bg gemini-shimmer-btn inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs"
                    >
                      <span>{modProg.status === 'Not Started' ? 'Start' : 'Continue'}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </MotionLink>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </motion.div>

      {/* Reset Progress Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm reset progress"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
              <h3 className="font-display text-base font-bold text-slate-900">
                Reset All Learning Progress?
              </h3>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
              This will permanently clear your completed lessons, visited lessons, streak dates, and recently visited list stored in your browser.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmResetOpen(false);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
