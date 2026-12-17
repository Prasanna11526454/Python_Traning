import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Code2,
  Cpu,
  FlaskConical,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { getLessonById, MODULES } from '@/src/data/modules';
import { GLOSSARY_TERMS } from '@/src/data/glossary';
import { WorkspaceMode } from '@/src/types/curriculum';
import { useLearning } from '@/src/context/LearningContext';
import { ArchitectureCanvas } from '@/src/components/ArchitectureCanvas';
import { ExecutionTimeline, TimelineSpeed } from '@/src/components/ExecutionTimeline';
import { CodeExplorer } from '@/src/components/CodeExplorer';
import { LessonContentPanel, LessonStage } from '@/src/components/LessonContentPanel';
import { ModuleSandbox } from '@/src/components/ModuleSandbox';
import { inferPythonType } from '@/src/utils/executionTracer';

const ALL_MODES: { id: WorkspaceMode; label: string; icon: typeof BookOpen }[] = [
  { id: 'learn', label: 'Learn', icon: BookOpen },
  { id: 'architecture', label: 'How It Works', icon: Cpu },
  { id: 'code', label: 'See Code', icon: Code2 },
  { id: 'sandbox', label: 'Try It', icon: FlaskConical },
];

export function WorkspacePage() {
  const { moduleId, lessonId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { progress, recordLessonVisit, toggleLessonComplete } = useLearning();

  const resolved = getLessonById(moduleId, lessonId);
  const module = resolved?.module;
  const lesson = resolved?.lesson;

  const availableModes = useMemo(() => {
    if (!lesson?.sandboxType) {
      return ALL_MODES.filter((m) => m.id !== 'sandbox');
    }
    return ALL_MODES;
  }, [lesson?.sandboxType]);

  const initialMode = (searchParams.get('mode') as WorkspaceMode) || 'learn';
  const [mode, setMode] = useState<WorkspaceMode>(
    availableModes.some((m) => m.id === initialMode) ? initialMode : 'learn'
  );
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState<TimelineSpeed>(1);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [desktopLessonsOpen, setDesktopLessonsOpen] = useState(true);
  const [lessonStage, setLessonStage] = useState<LessonStage>('overview');
  const [scrollAllSections, setScrollAllSections] = useState(false);

  const prevStepVarsRef = useRef<Record<string, string>>({});
  const [prevVarMap, setPrevVarMap] = useState<Record<string, string>>({});
  const [changedVarKeys, setChangedVarKeys] = useState<string[]>([]);

  useEffect(() => {
    const paramMode = searchParams.get('mode') as WorkspaceMode | null;
    if (paramMode && availableModes.some((m) => m.id === paramMode)) {
      setMode(paramMode);
    } else if (paramMode && !availableModes.some((m) => m.id === paramMode)) {
      setMode('learn');
    }
  }, [searchParams, availableModes]);

  useEffect(() => {
    if (module && lesson) {
      setActiveStepIndex(0);
      setSelectedLine(null);
      setIsPlaying(false);
      setLessonStage('overview');
      prevStepVarsRef.current = {};
      setChangedVarKeys([]);
      recordLessonVisit(module.id, lesson.id, lesson.title, module.title);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module?.id, lesson?.id]);

  useEffect(() => {
    if (!isPlaying || !lesson) return;
    const totalSteps = lesson.architecture.steps.length;
    if (totalSteps <= 1) {
      setIsPlaying(false);
      return;
    }

    const intervalMs = playSpeed === 0.5 ? 2800 : playSpeed === 2 ? 850 : 1700;
    const timer = setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        setSelectedLine(null);
        return prev + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isPlaying, lesson, playSpeed]);

  const steps = lesson?.architecture.steps || [];
  const activeStep = steps[activeStepIndex] || steps[0];

  useEffect(() => {
    if (!activeStep) return;
    const prev = prevStepVarsRef.current;
    const next = activeStep.variables || {};
    const changed = Object.keys(next).filter((k) => prev[k] !== next[k]);
    setPrevVarMap(prev);
    setChangedVarKeys(changed);
    prevStepVarsRef.current = next;
  }, [activeStep]);

  useEffect(() => {
    if (!lesson) return;
    const total = lesson.architecture.steps.length;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowRight') {
        setIsPlaying(false);
        setSelectedLine(null);
        setActiveStepIndex((p) => Math.min(total - 1, p + 1));
      } else if (e.key === 'ArrowLeft') {
        setIsPlaying(false);
        setSelectedLine(null);
        setActiveStepIndex((p) => Math.max(0, p - 1));
      } else if ((e.key === ' ' || e.code === 'Space') && tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        setSelectedLine(null);
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lesson]);

  if (!module || !lesson) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">Lesson Not Found</h1>
        <Link to="/modules" className="mt-4 inline-block text-sm font-semibold text-blue-600">
          Return to Module Bookshelf
        </Link>
      </div>
    );
  }

  const currentLessonIdx = module.lessons.findIndex((l) => l.id === lesson.id);
  const nextLesson = module.lessons[currentLessonIdx + 1];
  const nextModule = MODULES.find((m) => m.number === module.number + 1);

  const linkedGlossary = GLOSSARY_TERMS.find((g) => g.id === activeStep?.glossaryTermId);
  const stepRatio = steps.length > 0 ? (activeStepIndex + 1) / steps.length : 1;

  const switchMode = (nextMode: WorkspaceMode) => {
    setMode(nextMode);
    setSearchParams({ mode: nextMode }, { replace: true });
  };

  const isViewportFittedLearn = mode === 'learn' && !scrollAllSections;

  return (
    <div
      className={`flex flex-col ${
        isViewportFittedLearn
          ? 'min-h-[calc(100vh-4rem)] lg:h-[calc(100vh-4rem)] lg:overflow-hidden'
          : 'min-h-[calc(100vh-4rem)]'
      }`}
    >
      {/* Top Workspace Bar */}
      <div className="shrink-0 border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur-md sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 lg:hidden"
              aria-label="Open lesson navigation"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              to={`/modules/${module.id}`}
              className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition-colors hover:text-blue-600"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Module {String(module.number).padStart(2, '0')}</span>
            </Link>
            <span className="text-slate-300">/</span>
            <h1 className="truncate font-display text-sm font-bold text-slate-900 sm:text-base">
              {lesson.title}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            {(mode === 'code' || mode === 'learn') && (
              <button
                type="button"
                onClick={() => setDesktopLessonsOpen((v) => !v)}
                className="hidden items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:text-blue-600 lg:inline-flex"
                title={desktopLessonsOpen ? 'Hide module lessons list' : 'Show module lessons list'}
              >
                {desktopLessonsOpen ? (
                  <>
                    <PanelLeftClose className="h-3.5 w-3.5 text-slate-500" />
                    <span>Wide View</span>
                  </>
                ) : (
                  <>
                    <PanelLeftOpen className="h-3.5 w-3.5 text-blue-600" />
                    <span>Show Lessons</span>
                  </>
                )}
              </button>
            )}
            <span className="hidden truncate font-mono text-[11px] font-medium text-blue-600 sm:inline">
              {lesson.sourceFile}
            </span>
            <button
              type="button"
              onClick={() => toggleLessonComplete(lesson.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                progress.completedLessonIds.includes(lesson.id)
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {progress.completedLessonIds.includes(lesson.id) ? 'Completed' : 'Mark Complete'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Workspace Body */}
      <div
        className={`mx-auto flex w-full max-w-[1440px] flex-1 gap-4 px-4 py-4 sm:px-6 ${
          isViewportFittedLearn ? 'lg:min-h-0' : ''
        }`}
      >
        {/* LEFT PANEL: Current Module Lessons */}
        {((mode !== 'code' && mode !== 'learn') || desktopLessonsOpen) && (
          <aside
            className={`hidden w-60 shrink-0 flex-col gap-3 lg:flex ${
              isViewportFittedLearn ? 'lg:min-h-0 lg:overflow-y-auto' : ''
            }`}
          >
            <div className="gemini-card rounded-2xl p-4">
            <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
              Module {String(module.number).padStart(2, '0')} Lessons
            </div>
            <div className="mt-3 space-y-1.5">
              {module.lessons.map((l) => {
                const active = l.id === lesson.id;
                const done = progress.completedLessonIds.includes(l.id);
                return (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => navigate(`/modules/${module.id}/learn/${l.id}?mode=${mode}`)}
                    className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors ${
                      active
                        ? 'border-blue-300 bg-blue-50/90 font-semibold text-blue-900'
                        : 'border-transparent text-slate-700 hover:bg-slate-100/80'
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-[11px] tabular-nums ${
                        active ? 'text-blue-600' : 'text-slate-500'
                      }`}
                    >
                      0{l.order}
                    </span>
                    <span className="flex-1 leading-snug">{l.title}</span>
                    {done && (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          </aside>
        )}

        {/* Animated Mobile Lesson Drawer */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-50 flex bg-slate-900/35 backdrop-blur-sm lg:hidden"
            >
              <motion.div
                initial={{ x: -24, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -24, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                className="w-72 border-r border-slate-200 bg-white p-4 shadow-xl"
              >
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <span className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                    <PanelLeftClose className="h-4 w-4 text-blue-600" />
                    Module {String(module.number).padStart(2, '0')} Lessons
                  </span>
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 space-y-1.5">
                  {module.lessons.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => {
                        setMobileNavOpen(false);
                        navigate(`/modules/${module.id}/learn/${l.id}?mode=${mode}`);
                      }}
                      className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs ${
                        l.id === lesson.id
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-mono">0{l.order}</span>
                      <span>{l.title}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
              <div className="flex-1" onClick={() => setMobileNavOpen(false)} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* CENTER PANEL: Workspace Canvas & Mode Switcher */}
        <main
          className={`flex min-w-0 flex-1 flex-col gap-3.5 ${
            isViewportFittedLearn ? 'lg:min-h-0' : ''
          }`}
        >
          <div className="gemini-card flex shrink-0 flex-wrap items-center gap-1.5 rounded-2xl p-1.5">
            {availableModes.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <motion.button
                  key={m.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => switchMode(m.id)}
                  className={`relative flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    active
                      ? 'text-white'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workspace-mode-indicator"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="gemini-gradient-bg absolute inset-0 rounded-xl shadow-sm"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{m.label}</span>
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${lesson.id}-${mode}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
              className={isViewportFittedLearn ? 'flex min-h-0 flex-1 flex-col' : ''}
            >
              {mode === 'learn' && (
                <LessonContentPanel
                  lesson={lesson}
                  module={module}
                  nextLesson={nextLesson}
                  nextModule={nextModule}
                  onSwitchMode={switchMode}
                  activeStage={lessonStage}
                  onChangeStage={setLessonStage}
                  scrollAll={scrollAllSections}
                  onToggleScrollAll={() => setScrollAllSections((v) => !v)}
                  steps={steps}
                  activeStepIndex={activeStepIndex}
                  onChangeStepIndex={(idx) => {
                    setIsPlaying(false);
                    setSelectedLine(null);
                    setActiveStepIndex(idx);
                  }}
                  isPlaying={isPlaying}
                  onTogglePlay={() => {
                    if (!isPlaying && activeStepIndex >= steps.length - 1) {
                      setActiveStepIndex(0);
                    }
                    setSelectedLine(null);
                    setIsPlaying((p) => !p);
                  }}
                  playSpeed={playSpeed}
                  onChangeSpeed={setPlaySpeed}
                  selectedLine={selectedLine}
                  onSelectLine={(ln) => {
                    setIsPlaying(false);
                    setSelectedLine(ln);
                    const matchingStep = steps.findIndex((s) => s.codeLines.includes(ln));
                    if (matchingStep >= 0) setActiveStepIndex(matchingStep);
                  }}
                  prevVarMap={prevVarMap}
                  changedVarKeys={changedVarKeys}
                />
              )}

              {mode === 'architecture' && (
                <div className="h-[460px]">
                  <ArchitectureCanvas
                    title={lesson.architecture.title}
                    nodes={lesson.architecture.nodes}
                    edges={lesson.architecture.edges}
                    activeNodeIds={activeStep?.activeNodeIds || []}
                    activeEdgeIds={activeStep?.activeEdgeIds || []}
                    onSelectNode={(nodeId) => {
                      const matchingIdx = steps.findIndex((s) =>
                        s.activeNodeIds.includes(nodeId)
                      );
                      if (matchingIdx >= 0) {
                        setIsPlaying(false);
                        setSelectedLine(null);
                        setActiveStepIndex(matchingIdx);
                      }
                    }}
                  />
                </div>
              )}

              {mode === 'code' && (
                <CodeExplorer
                  lesson={lesson}
                  activeStep={activeStep}
                  selectedLine={selectedLine}
                  onSelectLine={(ln) => {
                    setIsPlaying(false);
                    setSelectedLine(ln);
                    const matchingStep = steps.findIndex((s) => s.codeLines.includes(ln));
                    if (matchingStep >= 0) setActiveStepIndex(matchingStep);
                  }}
                />
              )}

              {mode === 'sandbox' && lesson.sandboxType && <ModuleSandbox lesson={lesson} />}
            </motion.div>
          </AnimatePresence>

          {/* Compact Step State Card on screens < xl (only in architecture/sandbox modes) */}
          {activeStep && mode !== 'code' && mode !== 'learn' && (
            <div className="gemini-card rounded-2xl p-4 xl:hidden">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
                  Step {activeStepIndex + 1} of {steps.length} · {activeStep.title}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                {activeStep.beginnerNote}
              </p>
              {Object.keys(activeStep.variables).length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {Object.entries(activeStep.variables).map(([k, v]) => (
                    <span
                      key={k}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-[11px] text-slate-800"
                    >
                      <span className="font-semibold text-blue-600">{k}</span> = {v}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>

        {/* RIGHT PANEL: Synchronized Step Explanation & Live State (for architecture/sandbox modes) */}
        {mode !== 'code' && mode !== 'learn' && (
          <aside className="hidden w-80 shrink-0 flex-col gap-3 xl:flex">
          <div className="gemini-card rounded-2xl p-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600 tabular-nums">
                Step {activeStepIndex + 1} of {steps.length}
              </span>
              <span className="font-mono text-[10px] text-slate-500">
                ← / → keys
              </span>
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <motion.div
                className="gemini-gradient-bg h-full origin-left rounded-full"
                initial={false}
                animate={{ scaleX: stepRatio }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${lesson.id}-${activeStep.id}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
              >
                <h2 className="mt-3 font-display text-sm font-bold text-slate-900">
                  {activeStep.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-slate-700">
                  {activeStep.beginnerNote}
                </p>
                {activeStep.technicalNote &&
                  activeStep.technicalNote !== activeStep.beginnerNote && (
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">
                      {activeStep.technicalNote}
                    </p>
                  )}

                {Object.keys(activeStep.variables).length > 0 && (
                  <div className="mt-4 border-t border-slate-200 pt-3">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-violet-600">
                      Step State &amp; Variables
                    </div>
                    <div className="mt-2 space-y-1.5">
                      {Object.entries(activeStep.variables).map(([k, v]) => {
                        const isChanged = changedVarKeys.includes(k);
                        const prevVal = prevVarMap[k];
                        const isMutated = isChanged && prevVal !== undefined;
                        const pyType = inferPythonType(v);
                        return (
                          <motion.div
                            key={`${k}-${v}`}
                            initial={isChanged ? { opacity: 0.5, scale: 0.94, x: -4 } : false}
                            animate={
                              isMutated
                                ? {
                                    opacity: 1,
                                    scale: 1,
                                    x: 0,
                                    borderColor: ['#10B981', '#F59E0B', '#93C5FD'],
                                  }
                                : { opacity: 1, scale: 1, x: 0 }
                            }
                            transition={{ duration: 0.35 }}
                            className={`rounded-xl border px-2.5 py-2 font-mono text-[11px] ${
                              isChanged
                                ? 'border-emerald-300 bg-emerald-50/50'
                                : 'border-slate-200 bg-white/80'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 font-semibold text-blue-700">
                                <span>{k}</span>
                                <span className="rounded border border-slate-200 bg-slate-100 px-1 py-0.5 text-[9px] font-semibold text-slate-600">
                                  {pyType}
                                </span>
                              </span>
                              {isChanged && (
                                <span className="font-mono text-[9px] font-bold uppercase text-amber-700">
                                  {isMutated ? 'MUTATED' : 'NEW'}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 truncate text-slate-800">
                              {isMutated ? (
                                <span className="flex items-center gap-1">
                                  <span className="text-slate-400 line-through">{prevVal}</span>
                                  <ArrowRight className="h-2.5 w-2.5 shrink-0 text-amber-600" />
                                  <span className="font-bold text-emerald-700">{v}</span>
                                </span>
                              ) : (
                                v
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeStep.consoleOutput && (
                  <div className="mt-4 border-t border-slate-200 pt-3">
                    <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                      Step Output (stdout)
                    </div>
                    <motion.pre
                      key={activeStep.consoleOutput}
                      initial={{ opacity: 0, x: -8, backgroundColor: 'rgba(16, 185, 129, 0.2)' }}
                      animate={{ opacity: 1, x: 0, backgroundColor: 'rgba(241, 245, 249, 1)' }}
                      transition={{ duration: 0.35 }}
                      className="mt-1.5 max-h-28 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-200 p-2.5 font-mono text-[11px] leading-relaxed text-emerald-800"
                    >
                      {activeStep.consoleOutput}
                    </motion.pre>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait">
            {linkedGlossary && (
              <motion.div
                key={linkedGlossary.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="rounded-2xl border border-blue-200/80 bg-blue-50/75 p-4 backdrop-blur"
              >
                <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-blue-700">
                  <BookMarked className="h-3.5 w-3.5" />
                  <span>Key Concept</span>
                </div>
                <div className="mt-1.5 text-xs font-bold text-slate-900">
                  {linkedGlossary.term}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {linkedGlossary.beginnerExplanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next Lesson Navigation */}
          <div className="gemini-card rounded-2xl p-4">
            {nextLesson ? (
              <Link
                to={`/modules/${module.id}/learn/${nextLesson.id}`}
                className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-600 hover:underline"
              >
                <span className="truncate">Next: {nextLesson.title}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : nextModule ? (
              <Link
                to={`/modules/${nextModule.id}`}
                className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <span className="truncate">Next Module: {nextModule.title}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            ) : (
              <Link
                to="/modules"
                className="flex items-center justify-between gap-2 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <span>Back to All Modules</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </Link>
            )}
          </div>
          </aside>
        )}
      </div>

      {/* Synchronized Bottom Execution Timeline (only in architecture & sandbox modes) */}
      {mode !== 'code' && mode !== 'learn' && (
        <ExecutionTimeline
          steps={steps}
          activeStepIndex={activeStepIndex}
          isPlaying={isPlaying}
          speed={playSpeed}
          onChangeSpeed={setPlaySpeed}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setSelectedLine(null);
            setActiveStepIndex(idx);
          }}
          onTogglePlay={() => {
            if (!isPlaying && activeStepIndex >= steps.length - 1) {
              setActiveStepIndex(0);
            }
            setSelectedLine(null);
            setIsPlaying((p) => !p);
          }}
          onPrev={() => {
            setIsPlaying(false);
            setSelectedLine(null);
            setActiveStepIndex((p) => Math.max(0, p - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            setSelectedLine(null);
            setActiveStepIndex((p) => Math.min(steps.length - 1, p + 1));
          }}
          onReplay={() => {
            setSelectedLine(null);
            setActiveStepIndex(0);
            setIsPlaying(true);
          }}
        />
      )}
    </div>
  );
}
