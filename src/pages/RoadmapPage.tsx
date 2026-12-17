import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Code2,
  Compass,
  Layers,
  Sparkles,
} from 'lucide-react';
import { MODULES } from '@/src/data/modules';
import { useLearning } from '@/src/context/LearningContext';
import { StepByStepVisualizer } from '@/src/components/StepByStepVisualizer';

const FEATURED_SCENARIOS = [
  {
    id: 'm1-control-flow',
    moduleId: 'module-1',
    label: 'Threshold Alerts & Loops',
    tag: 'if / elif / for / break',
  },
  {
    id: 'm1-variables',
    moduleId: 'module-1',
    label: 'Telemetry & Type Casting',
    tag: 'int / float / str / None',
  },
  {
    id: 'm1-data-structures',
    moduleId: 'module-1',
    label: 'Log Parsing & Collections',
    tag: 'list / tuple / set / dict',
  },
  {
    id: 'm2-classes-objects',
    moduleId: 'module-2',
    label: 'OOP Server Blueprint',
    tag: 'class / __init__ / cls',
  },
  {
    id: 'm3-series-dataframes',
    moduleId: 'module-3',
    label: 'Pandas Server Inventory',
    tag: 'DataFrame / filter',
  },
  {
    id: 'm6-flask-routes',
    moduleId: 'module-6',
    label: 'Flask Health API',
    tag: '@app.get / JSON',
  },
];

const PHASES = [
  {
    name: 'Setup & Environment',
    summary: 'Interpreter architecture, virtual environments (venv), pip package isolation, and project workspace structure.',
    color: '#2563EB',
  },
  {
    name: 'Core Foundations',
    summary: 'Variables, data types, control flow, collections, functions, file/error safety, and Object-Oriented Programming.',
    color: '#7C3AED',
  },
  {
    name: 'Data & Analytics',
    summary: 'Pandas DataFrames, NumPy vectorized arrays & broadcasting, and Matplotlib/Seaborn operations dashboards.',
    color: '#059669',
  },
  {
    name: 'APIs & Databases',
    summary: 'Flask REST API endpoints & JSON status codes, SQLite lifecycle, parameterized queries, and SQL Server/MySQL connectors.',
    color: '#D97706',
  },
  {
    name: 'Automation & Projects',
    summary: 'Multi-tab Excel styling with openpyxl, IT Operations regex/subprocess scripting, and 10 end-to-end IT Ops projects.',
    color: '#E11D48',
  },
] as const;

export function RoadmapPage() {
  const { getModuleProgress } = useLearning();
  const [searchParams] = useSearchParams();
  const initialModule = useMemo(() => {
    const reqMod = searchParams.get('module');
    return MODULES.find((m) => m.id === reqMod)?.id ?? 'module-1';
  }, [searchParams]);
  const initialLesson = useMemo(() => {
    const mod = MODULES.find((m) => m.id === initialModule) ?? MODULES[1];
    const reqLesson = searchParams.get('lesson');
    return mod.lessons.find((l) => l.id === reqLesson)?.id ?? mod.lessons[0]?.id ?? 'm1-control-flow';
  }, [searchParams, initialModule]);

  const [selectedModuleId, setSelectedModuleId] = useState<string>(initialModule);
  const [selectedLessonId, setSelectedLessonId] = useState<string>(initialLesson);
  const [showCurriculumPath, setShowCurriculumPath] = useState(false);

  const activeModule = useMemo(
    () => MODULES.find((m) => m.id === selectedModuleId) || MODULES[1] || MODULES[0],
    [selectedModuleId]
  );

  const activeLesson = useMemo(
    () =>
      activeModule.lessons.find((l) => l.id === selectedLessonId) ||
      activeModule.lessons[0],
    [activeModule, selectedLessonId]
  );

  const handleSelectScenario = (moduleId: string, lessonId: string) => {
    setSelectedModuleId(moduleId);
    setSelectedLessonId(lessonId);
  };

  const handleModuleChange = (nextModId: string) => {
    setSelectedModuleId(nextModId);
    const mod = MODULES.find((m) => m.id === nextModId);
    if (mod && mod.lessons[0]) {
      setSelectedLessonId(mod.lessons[0].id);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px] space-y-6">
        {/* Page Header */}
        <div className="flex flex-col gap-4 border-b border-slate-200/90 pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Compass className="h-4 w-4" />
              <span>Interactive Line-by-Line Execution Visualizer · IT Operations Python</span>
            </div>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Step-by-Step <span className="gemini-shimmer-text">Execution</span>
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              Watch Python execute one line at a time. Inspect live memory allocations, variable mutations, branch conditions, and console output across every lesson.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to={`/modules/${activeModule.id}/learn/${activeLesson.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-blue-400 hover:text-blue-600"
            >
              <BookOpen className="h-3.5 w-3.5 text-blue-600" />
              <span>Open Full Lesson</span>
            </Link>
            <Link
              to="/editor"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-blue-400 hover:text-blue-600"
            >
              <Code2 className="h-3.5 w-3.5 text-violet-600" />
              <span>Open Code Editor</span>
            </Link>
          </div>
        </div>

        {/* Featured Scenario Chips + Module/Lesson Picker */}
        <div className="gemini-card space-y-3 rounded-2xl p-4">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                <Sparkles className="h-3.5 w-3.5 text-violet-600" />
                <span>IT Ops Traces:</span>
              </span>
              {FEATURED_SCENARIOS.map((sc) => {
                const active = activeLesson.id === sc.id;
                return (
                  <motion.button
                    key={sc.id}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => handleSelectScenario(sc.moduleId, sc.id)}
                    className={`relative rounded-xl border px-3 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'border-transparent text-white shadow-[0_6px_16px_rgba(37,99,235,0.24)]'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="roadmap-scenario-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="gemini-gradient-bg absolute inset-0 rounded-xl"
                      />
                    )}
                    <span className="relative z-10 font-semibold">{sc.label}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Module & Lesson Dropdown Selectors for all 11 Modules */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="step-module-select">
                Select Module
              </label>
              <select
                id="step-module-select"
                value={activeModule.id}
                onChange={(e) => handleModuleChange(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs focus:border-blue-500 focus:outline-none"
              >
                {MODULES.map((m) => (
                  <option key={m.id} value={m.id}>
                    Module {String(m.number).padStart(2, '0')}: {m.shortTitle}
                  </option>
                ))}
              </select>

              <label className="sr-only" htmlFor="step-lesson-select">
                Select Lesson
              </label>
              <select
                id="step-lesson-select"
                value={activeLesson.id}
                onChange={(e) => setSelectedLessonId(e.target.value)}
                className="max-w-[260px] rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-xs focus:border-blue-500 focus:outline-none"
              >
                {activeModule.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    0{l.order}. {l.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Interactive Step-by-Step Execution Visualizer */}
        <StepByStepVisualizer lesson={activeLesson} idPrefix="roadmap-sbs" />

        {/* Collapsible 5-Stage Curriculum Overview Drawer */}
        <div className="gemini-card rounded-2xl p-4">
          <button
            type="button"
            onClick={() => setShowCurriculumPath((p) => !p)}
            className="flex w-full items-center justify-between gap-3 text-left"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Layers className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-sm font-bold text-slate-900">
                  5-Stage Enterprise Python Curriculum Path (Modules 00–10)
                </div>
                <div className="text-xs text-slate-600">
                  Browse all five structured stages or click any module to inspect its lessons.
                </div>
              </div>
            </div>
            <ChevronDown
              className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                showCurriculumPath ? 'rotate-180' : ''
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {showCurriculumPath && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="mt-5 space-y-6 border-t border-slate-200/80 pt-5">
                  {PHASES.map((phase, phaseIdx) => {
                    const phaseModules = MODULES.filter((m) => m.phase === phase.name);
                    return (
                      <section key={phase.name} className="space-y-3">
                        <div>
                          <span
                            className="font-mono text-xs font-bold uppercase tracking-wider"
                            style={{ color: phase.color }}
                          >
                            Stage 0{phaseIdx + 1} · {phase.name}
                          </span>
                          <p className="mt-0.5 text-xs text-slate-600">{phase.summary}</p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {phaseModules.map((mod) => {
                            const prog = getModuleProgress(mod);
                            return (
                              <Link
                                key={mod.id}
                                to={`/modules/${mod.id}`}
                                className="group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white/90 p-4 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
                              >
                                <div>
                                  <div className="flex items-center justify-between font-mono text-[11px]">
                                    <span className="font-bold" style={{ color: mod.spineColor }}>
                                      MODULE {String(mod.number).padStart(2, '0')}
                                    </span>
                                    <span className="text-slate-600 tabular-nums">
                                      {prog.completedLessons}/{prog.totalLessons} ({prog.completionPct}%)
                                    </span>
                                  </div>
                                  <h3 className="mt-1.5 font-display text-sm font-bold text-slate-900 group-hover:text-blue-600">
                                    {mod.title}
                                  </h3>
                                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                    {mod.tagline}
                                  </p>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 font-mono text-[11px] text-slate-500">
                                  <span className="truncate">{mod.sourceFiles[0]}</span>
                                  <ArrowRight className="h-3.5 w-3.5 text-blue-600 transition-transform group-hover:translate-x-0.5" />
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
