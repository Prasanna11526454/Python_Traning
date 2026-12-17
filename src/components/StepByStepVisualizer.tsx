import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Database,
  FileCode2,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { Lesson } from '@/src/types/curriculum';
import { buildLessonTrace, PythonValueType, TraceStep } from '@/src/utils/executionTracer';

export type PlaybackSpeed = 0.5 | 1 | 2;

const SPEED_OPTIONS: { value: PlaybackSpeed; label: string; intervalMs: number }[] = [
  { value: 0.5, label: '0.5x', intervalMs: 2800 },
  { value: 1, label: '1x', intervalMs: 1500 },
  { value: 2, label: '2x', intervalMs: 750 },
];

const TYPE_BADGE_STYLES: Record<PythonValueType, string> = {
  int: 'border-blue-200 bg-blue-50 text-blue-700',
  float: 'border-sky-200 bg-sky-50 text-sky-700',
  str: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  bool: 'border-amber-200 bg-amber-50 text-amber-700',
  list: 'border-violet-200 bg-violet-50 text-violet-700',
  dict: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  tuple: 'border-purple-200 bg-purple-50 text-purple-700',
  set: 'border-teal-200 bg-teal-50 text-teal-700',
  NoneType: 'border-slate-200 bg-slate-100 text-slate-600',
  object: 'border-slate-200 bg-slate-100 text-slate-700',
};

const PY_KEYWORDS = new Set([
  'False',
  'None',
  'True',
  'and',
  'as',
  'assert',
  'async',
  'await',
  'break',
  'class',
  'continue',
  'def',
  'del',
  'elif',
  'else',
  'except',
  'finally',
  'for',
  'from',
  'global',
  'if',
  'import',
  'in',
  'is',
  'lambda',
  'nonlocal',
  'not',
  'or',
  'pass',
  'raise',
  'return',
  'try',
  'while',
  'with',
  'yield',
]);

const PY_BUILTINS = new Set([
  'print',
  'len',
  'range',
  'int',
  'float',
  'str',
  'bool',
  'list',
  'dict',
  'set',
  'tuple',
  'type',
  'sorted',
  'sum',
  'min',
  'max',
  'enumerate',
  'zip',
  'open',
]);

function renderHighlightedLine(lineText: string) {
  if (!lineText) return <span> </span>;

  // Split trailing comment cleanly (ignoring # inside strings)
  let inQuote: '"' | "'" | null = null;
  let commentStart = -1;
  for (let i = 0; i < lineText.length; i++) {
    const ch = lineText[i];
    if (inQuote) {
      if (ch === inQuote && lineText[i - 1] !== '\\') inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '#') {
      commentStart = i;
      break;
    }
  }

  const codePart = commentStart >= 0 ? lineText.slice(0, commentStart) : lineText;
  const commentPart = commentStart >= 0 ? lineText.slice(commentStart) : '';

  const tokens = codePart.split(/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b[A-Za-z_]\w*\b|\b\d+(?:\.\d+)?\b)/g);

  return (
    <>
      {tokens.map((tok, i) => {
        if (!tok) return null;
        if (
          (tok.startsWith('"') && tok.endsWith('"')) ||
          (tok.startsWith("'") && tok.endsWith("'"))
        ) {
          return (
            <span key={i} className="text-emerald-700">
              {tok}
            </span>
          );
        }
        if (PY_KEYWORDS.has(tok)) {
          return (
            <span key={i} className="font-semibold text-violet-700">
              {tok}
            </span>
          );
        }
        if (PY_BUILTINS.has(tok)) {
          return (
            <span key={i} className="text-blue-600">
              {tok}
            </span>
          );
        }
        if (/^\d+(?:\.\d+)?$/.test(tok)) {
          return (
            <span key={i} className="text-amber-700">
              {tok}
            </span>
          );
        }
        return (
          <span key={i} className="text-slate-900">
            {tok}
          </span>
        );
      })}
      {commentPart && <span className="italic text-slate-400">{commentPart}</span>}
    </>
  );
}

interface StepByStepVisualizerProps {
  lesson: Lesson;
  /** Optional unique namespace for layoutId animations if multiple instances render */
  idPrefix?: string;
}

export function StepByStepVisualizer({
  lesson,
  idPrefix = 'sbs',
}: StepByStepVisualizerProps) {
  const shouldReduceMotion = useReducedMotion();
  const traceSteps = useMemo(() => buildLessonTrace(lesson), [lesson]);
  const codeLines = useMemo(() => lesson.code.split('\n'), [lesson.code]);

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [explanationDepth, setExplanationDepth] = useState<'beginner' | 'technical'>('beginner');

  const lineRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const isScrubbingRef = useRef(false);

  // Reset playback state cleanly whenever lesson changes
  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [lesson.id]);

  const totalSteps = traceSteps.length;
  const activeStep: TraceStep | undefined = traceSteps[stepIndex] || traceSteps[0];

  // Auto-play timer driven by selected speed (0.5x / 1x / 2x)
  useEffect(() => {
    if (!isPlaying || totalSteps <= 1) return;
    const speedCfg = SPEED_OPTIONS.find((s) => s.value === speed) || SPEED_OPTIONS[1];
    const timer = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= totalSteps) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedCfg.intervalMs);

    return () => window.clearInterval(timer);
  }, [isPlaying, speed, totalSteps]);

  // Keyboard shortcuts: Left/Right arrows to step, Space to Play/Pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((p) => Math.max(0, p - 1));
      } else if (e.key === ' ' || e.code === 'Space') {
        // Only hijack Space if not focused on a button/link
        if (tag !== 'button' && tag !== 'a') {
          e.preventDefault();
          if (!isPlaying && stepIndex >= totalSteps - 1) {
            setStepIndex(0);
            setIsPlaying(true);
          } else {
            setIsPlaying((p) => !p);
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [totalSteps, isPlaying, stepIndex]);

  // Smoothly keep the active line visible inside scrollable code containers
  useEffect(() => {
    if (!activeStep) return;
    const el = lineRefs.current[activeStep.activeLine];
    if (el) {
      el.scrollIntoView({ block: 'nearest', behavior: shouldReduceMotion ? 'auto' : 'smooth' });
    }
  }, [activeStep?.activeLine, shouldReduceMotion, activeStep]);

  if (!activeStep) return null;

  const progressPct = totalSteps > 1 ? ((stepIndex + 1) / totalSteps) * 100 : 100;

  const handleTogglePlay = () => {
    if (!isPlaying && stepIndex >= totalSteps - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((p) => !p);
    }
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setStepIndex((p) => Math.max(0, p - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setStepIndex((p) => Math.min(totalSteps - 1, p + 1));
  };

  const handleRestart = () => {
    setIsPlaying(false);
    setStepIndex(0);
  };

  const scrubToClientX = (clientX: number) => {
    if (!scrubberRef.current || totalSteps <= 1) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, clientX - rect.left));
    const ratio = rect.width > 0 ? clickX / rect.width : 0;
    const targetIdx = Math.min(totalSteps - 1, Math.max(0, Math.round(ratio * (totalSteps - 1))));
    setIsPlaying(false);
    setStepIndex(targetIdx);
  };

  const handleScrubberPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isScrubbingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubToClientX(e.clientX);
  };

  const handleScrubberPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isScrubbingRef.current) return;
    scrubToClientX(e.clientX);
  };

  const handleScrubberPointerUp = () => {
    isScrubbingRef.current = false;
  };

  const handleJumpToLine = (lineNumber: number) => {
    const matchIdx = traceSteps.findIndex((s) => s.activeLine === lineNumber);
    if (matchIdx >= 0) {
      setIsPlaying(false);
      setStepIndex(matchIdx);
    }
  };

  return (
    <div className="space-y-4">
      {/* Animated "What's Happening on This Step" Explanation Banner */}
      <div className="gemini-feature-card relative overflow-hidden rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="gemini-gradient-bg inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[11px] font-bold text-white shadow-xs tabular-nums">
              <Sparkles className="h-3 w-3" />
              <span>
                Step {stepIndex + 1} of {totalSteps}
              </span>
            </span>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
              What&apos;s Happening on This Step
            </span>
            <span className="rounded-md border border-blue-200/80 bg-blue-50/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-blue-700 tabular-nums">
              Line {activeStep.activeLine}
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white/85 p-0.5">
            {(['beginner', 'technical'] as const).map((depth) => {
              const active = explanationDepth === depth;
              return (
                <button
                  key={depth}
                  type="button"
                  onClick={() => setExplanationDepth(depth)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? 'bg-[#1A73E8] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {depth === 'beginner' ? 'Simple English' : 'Extra Detail'}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`${lesson.id}-${activeStep.id}-${explanationDepth}`}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
                {activeStep.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-700">
                {explanationDepth === 'technical'
                  ? activeStep.explanation
                  : activeStep.beginnerExplanation}
              </p>
            </div>

            {activeStep.branchEvaluation && (
              <motion.span
                initial={shouldReduceMotion ? false : { scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 380, damping: 20 }}
                className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl border px-3 py-1.5 font-mono text-xs font-bold shadow-xs sm:self-center ${
                  activeStep.branchEvaluation.result
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                    : 'border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                <span>Condition:</span>
                <span>{activeStep.branchEvaluation.label}</span>
              </motion.span>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Main Split Workspace: Code Execution Canvas + Live Memory & Console Output */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* LEFT: Code Execution Pointer & Line Highlighting */}
        <div className="gemini-card flex flex-col overflow-hidden rounded-2xl lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/90 bg-slate-50/85 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-blue-600" />
              <span className="font-mono text-xs font-bold text-slate-900">
                {lesson.sourceFile}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                · Click any line to jump
              </span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[10px] font-semibold">
              <span className="flex items-center gap-1 text-blue-700">
                <span className="text-[9px]">▶</span> Active
              </span>
              <span className="flex items-center gap-1 text-emerald-700">
                <span>✓</span> Executed
              </span>
            </div>
          </div>

          <div className="relative max-h-[430px] overflow-auto bg-white/75 py-2.5 font-mono text-[13px] leading-6">
            {codeLines.map((lineText, idx) => {
              const lineNum = idx + 1;
              const isActive = activeStep.activeLine === lineNum;
              const isExecuted = activeStep.executedLines.includes(lineNum) && !isActive;
              const hasStepForLine = traceSteps.some((s) => s.activeLine === lineNum);
              const branchEval =
                isActive && activeStep.branchEvaluation?.line === lineNum
                  ? activeStep.branchEvaluation
                  : null;

              return (
                <div
                  key={lineNum}
                  ref={(el) => {
                    lineRefs.current[lineNum] = el;
                  }}
                  onClick={() => handleJumpToLine(lineNum)}
                  className={`relative flex items-center px-3 py-0.5 transition-colors ${
                    hasStepForLine ? 'cursor-pointer hover:bg-slate-100/70' : 'cursor-default'
                  }`}
                >
                  {/* Gliding Cobalt-Violet Active-Line Highlight Bar (layoutId="active-line-pill") */}
                  {isActive && (
                    <motion.div
                      layoutId="active-line-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="pointer-events-none absolute inset-y-0 inset-x-1 rounded-r-lg border-l-[3px] border-[#1A73E8] bg-[#E8F0FE]/75 shadow-[inset_0_0_0_1px_rgba(26,115,232,0.16)]"
                    >
                      {!shouldReduceMotion && (
                        <motion.div
                          animate={{ opacity: [0.2, 0.45, 0.2] }}
                          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                          className="absolute inset-0 rounded-r-lg bg-gradient-to-r from-[#1A73E8]/10 via-[#4285F4]/10 to-[#8AB4F8]/10"
                        />
                      )}
                    </motion.div>
                  )}

                  {/* Gutter: Play Pointer (▶) / Executed Checkmark (✓) + Line Number */}
                  <div className="relative z-10 flex w-14 shrink-0 select-none items-center justify-between pr-3">
                    <div className="flex w-5 items-center justify-center">
                      {isActive ? (
                        <motion.span
                          layoutId={`${idPrefix}-active-line-arrow`}
                          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                          className="text-[11px] font-bold text-[#1A73E8]"
                          aria-label="Executing line"
                        >
                          ▶
                        </motion.span>
                      ) : isExecuted ? (
                        <motion.span
                          initial={shouldReduceMotion ? false : { scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 0.75 }}
                          className="text-[11px] font-bold text-emerald-600"
                          title="Already executed"
                        >
                          ✓
                        </motion.span>
                      ) : (
                        <span className="text-[10px] text-transparent">·</span>
                      )}
                    </div>
                    <span
                      className={`text-right text-[11px] tabular-nums ${
                        isActive
                          ? 'font-bold text-[#1A73E8]'
                          : isExecuted
                          ? 'font-medium text-slate-500'
                          : 'text-slate-400'
                      }`}
                    >
                      {lineNum}
                    </span>
                  </div>

                  {/* Python Code Line + Inline Branch Decision Badge */}
                  <div className="relative z-10 flex min-w-0 flex-1 items-center justify-between gap-3">
                    <code className="whitespace-pre font-mono text-[13px]">
                      {renderHighlightedLine(lineText)}
                    </code>

                    <AnimatePresence>
                      {branchEval && (
                        <motion.span
                          key={`branch-${activeStep.id}-${lineNum}`}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, scale: 0.72, x: -8 }
                          }
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                          className={`mr-1 shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold shadow-xs ${
                            branchEval.result
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                              : 'border-rose-300 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {branchEval.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Animated Live Memory & Variable Inspector + Console Output Stream */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Live Memory & Variable Inspector */}
          <div className="gemini-card flex-1 rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-violet-700">
                <Database className="h-3.5 w-3.5" />
                <span>Live Memory &amp; Variables</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {activeStep.variables.length}{' '}
                {activeStep.variables.length === 1 ? 'binding' : 'bindings'}
              </span>
            </div>

            <div className="mt-3 max-h-[225px] space-y-2 overflow-y-auto pr-0.5">
              {activeStep.variables.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center text-xs text-slate-500">
                  No variables bound yet — step forward to watch Python allocate objects in memory.
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {activeStep.variables.map((v) => {
                    const typeCls = TYPE_BADGE_STYLES[v.type] || TYPE_BADGE_STYLES.object;
                    return (
                      <motion.div
                        key={v.name}
                        layout
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.9, y: 8 }
                        }
                        animate={
                          v.isMutated && !shouldReduceMotion
                            ? {
                                opacity: 1,
                                scale: [1, 1.02, 1],
                                y: 0,
                                borderColor: ['#10B981', '#F59E0B', '#A7F3D0'],
                                boxShadow: [
                                  '0 0 0 0 rgba(16,185,129,0)',
                                  '0 0 0 3px rgba(245,158,11,0.28)',
                                  '0 4px 14px rgba(16,185,129,0.14)',
                                ],
                              }
                            : {
                                opacity: 1,
                                scale: 1,
                                y: 0,
                                borderColor: v.isNew ? '#93C5FD' : '#E2E8F0',
                                boxShadow: v.isNew
                                  ? '0 4px 14px rgba(37,99,235,0.1)'
                                  : '0 2px 6px rgba(15,23,42,0.03)',
                              }
                        }
                        exit={{ opacity: 0, scale: 0.92 }}
                        transition={{
                          type: 'spring',
                          stiffness: 340,
                          damping: 24,
                        }}
                        className="relative rounded-xl border bg-white/90 px-3 py-2 backdrop-blur-md"
                      >
                        {/* Keyed Emerald/Amber Mutation Flash Ring that replays on every consecutive mutation */}
                        {v.isMutated && !shouldReduceMotion && (
                          <motion.span
                            key={`mut-flash-${activeStep.id}-${v.name}`}
                            aria-hidden="true"
                            initial={{ opacity: 0.95, scale: 0.99 }}
                            animate={{ opacity: 0, scale: 1.015 }}
                            transition={{ duration: 0.85, ease: 'easeOut' }}
                            className="pointer-events-none absolute -inset-px rounded-xl border-2 border-amber-400 shadow-[0_0_18px_rgba(16,185,129,0.38)]"
                          />
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="truncate font-mono text-xs font-bold text-blue-700">
                              {v.name}
                            </span>
                            <span
                              className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${typeCls}`}
                            >
                              {v.type}
                            </span>
                          </div>

                          {v.isMutated ? (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-amber-800">
                              Updated
                            </span>
                          ) : v.isNew ? (
                            <span className="rounded bg-blue-100 px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-blue-700">
                              New
                            </span>
                          ) : null}
                        </div>

                        {/* Value Display with Old -> New Mutation Transition */}
                        <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs">
                          {v.isMutated && v.prevValue !== undefined ? (
                            <motion.div
                              key={`${v.name}-${v.prevValue}-${v.value}`}
                              initial={shouldReduceMotion ? false : { opacity: 0.4, x: -4 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.24 }}
                              className="flex flex-wrap items-center gap-1.5"
                            >
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-500 line-through">
                                {v.prevValue}
                              </span>
                              <ArrowRight className="h-3 w-3 shrink-0 text-amber-600" />
                              <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-800">
                                {v.value}
                              </span>
                            </motion.div>
                          ) : (
                            <span className="truncate font-semibold text-slate-800">
                              {v.value}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </div>

          {/* Animated Console Output Stream */}
          <div className="gemini-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-700">
                <Terminal className="h-3.5 w-3.5" />
                <span>Console Output (stdout)</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                {activeStep.consoleLines.length}{' '}
                {activeStep.consoleLines.length === 1 ? 'line' : 'lines'}
              </span>
            </div>

            <div className="mt-2.5 min-h-[108px] max-h-[160px] space-y-1 overflow-y-auto rounded-xl border border-slate-200/90 bg-[#F1F5F9]/90 p-2.5 font-mono text-xs">
              {activeStep.consoleLines.length === 0 ? (
                <div className="py-5 text-center text-[11px] text-slate-500">
                  Waiting for a <code className="text-blue-700">print()</code> statement to execute...
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {activeStep.consoleLines.map((line) => (
                    <motion.div
                      key={line.id}
                      initial={
                        line.isNew && !shouldReduceMotion
                          ? {
                              opacity: 0,
                              x: -14,
                              backgroundColor: 'rgba(16, 185, 129, 0.24)',
                            }
                          : { opacity: 1, x: 0, backgroundColor: 'rgba(255, 255, 255, 0)' }
                      }
                      animate={{
                        opacity: 1,
                        x: 0,
                        backgroundColor: line.isNew
                          ? 'rgba(16, 185, 129, 0.1)'
                          : 'rgba(255, 255, 255, 0)',
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 26,
                        backgroundColor: { duration: 0.8 },
                      }}
                      className="flex items-start gap-2 rounded-lg px-2 py-1 text-slate-900"
                    >
                      <span className="select-none font-bold text-emerald-600">&gt;</span>
                      <span className="whitespace-pre-wrap break-words font-medium">
                        {line.text}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Tactile Playback Bar, Clickable Progress Scrubber & Auto-Play Speed Toggle */}
      <div className="gemini-card rounded-2xl p-4">
        {/* Clickable Timeline Scrubber Bar */}
        <div className="mb-3.5">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] text-slate-600">
            <span className="font-semibold text-slate-800 tabular-nums">
              Step {stepIndex + 1} of {totalSteps}
            </span>
            <span className="hidden text-slate-500 sm:inline">
              Shortcuts: <kbd className="rounded border border-slate-200 bg-slate-50 px-1">←</kbd>{' '}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1">→</kbd> step ·{' '}
              <kbd className="rounded border border-slate-200 bg-slate-50 px-1">Space</kbd> play/pause
            </span>
          </div>

          <div
            ref={scrubberRef}
            onPointerDown={handleScrubberPointerDown}
            onPointerMove={handleScrubberPointerMove}
            onPointerUp={handleScrubberPointerUp}
            onPointerCancel={handleScrubberPointerUp}
            role="slider"
            aria-label="Execution step scrubber"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={stepIndex + 1}
            tabIndex={0}
            className="group relative flex h-5 cursor-pointer touch-none items-center"
          >
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-slate-200/90 shadow-inner">
              <motion.div
                className="gemini-progress-fill h-full rounded-full"
                initial={false}
                animate={{ width: `${progressPct}%` }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              />
            </div>

            {/* Step tick markers */}
            {totalSteps > 1 && totalSteps <= 24 && (
              <div className="pointer-events-none absolute inset-x-0 flex items-center justify-between px-0.5">
                {traceSteps.map((st, idx) => {
                  const passed = idx <= stepIndex;
                  const current = idx === stepIndex;
                  return (
                    <span
                      key={st.id}
                      className={`h-2.5 w-2.5 rounded-full border transition-transform ${
                        current
                          ? 'scale-125 border-white bg-[#2563EB] shadow-[0_0_0_3px_rgba(37,99,235,0.28)]'
                          : passed
                          ? 'border-white bg-indigo-500'
                          : 'border-slate-300 bg-white'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Transport Controls + Speed Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handlePrev}
              disabled={stepIndex <= 0}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous step"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>Prev Step</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleTogglePlay}
              className="gemini-gradient-bg gemini-shimmer-btn inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(37,99,235,0.28)]"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleNext}
              disabled={stepIndex >= totalSteps - 1}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:border-blue-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next step"
            >
              <span>Next Step</span>
              <SkipForward className="h-3.5 w-3.5" />
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={handleRestart}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium text-slate-600 shadow-xs transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
              aria-label="Restart execution from Step 1"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restart</span>
            </motion.button>
          </div>

          {/* 0.5x / 1x / 2x Auto-Play Speed Pill Toggle */}
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <Gauge className="h-3.5 w-3.5 text-blue-600" />
              <span>Speed</span>
            </span>
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
              {SPEED_OPTIONS.map((opt) => {
                const active = speed === opt.value;
                return (
                  <motion.button
                    key={opt.value}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSpeed(opt.value)}
                    className={`relative rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-colors ${
                      active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId={`${idPrefix}-speed-pill`}
                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                        className="gemini-gradient-bg absolute inset-0 rounded-lg shadow-xs"
                      />
                    )}
                    <span className="relative z-10">{opt.label}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Step Jump Pills */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto border-t border-slate-200/80 pt-3">
          {traceSteps.map((st, idx) => {
            const isCurrent = idx === stepIndex;
            const isVisited = idx < stepIndex;
            return (
              <motion.button
                key={st.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setIsPlaying(false);
                  setStepIndex(idx);
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isCurrent
                    ? 'border-blue-500 bg-blue-50 font-bold text-blue-700 shadow-xs'
                    : isVisited
                    ? 'border-emerald-200 bg-emerald-50/80 font-medium text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                {isVisited && <Check className="h-3 w-3 text-emerald-600" />}
                <span className="tabular-nums">
                  {idx + 1}. L{st.activeLine}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
