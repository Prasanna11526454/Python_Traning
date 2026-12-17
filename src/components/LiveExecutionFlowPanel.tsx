import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  EyeOff,
  Gauge,
  GitBranch,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Terminal,
  Variable,
  XCircle,
} from 'lucide-react';
import type { PythonValueType } from '@/src/utils/executionTracer';
import type { LiveStepKind, LiveTraceResult, LiveTraceStep } from '@/src/utils/livePythonTracer';
import type { PyodideExecutionResult } from '@/src/utils/pyodideRunner';

export type LiveFlowSpeed = 0.5 | 1 | 2;

const SPEED_OPTIONS: LiveFlowSpeed[] = [0.5, 1, 2];

const KIND_BADGE_MAP: Record<LiveStepKind, { label: string; cls: string }> = {
  assignment: {
    label: 'Assignment',
    cls: 'border-blue-200 bg-blue-50 text-blue-700',
  },
  'loop-start': {
    label: 'Loop Start',
    cls: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  'loop-iter': {
    label: 'For Loop Iteration',
    cls: 'border-indigo-200 bg-indigo-50 text-indigo-700',
  },
  'loop-exit': {
    label: 'Loop Exit',
    cls: 'border-slate-200 bg-slate-100 text-slate-700',
  },
  condition: {
    label: 'Condition Check',
    cls: 'border-violet-200 bg-violet-50 text-violet-700',
  },
  print: {
    label: 'Console Output',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  call: {
    label: 'Function Call',
    cls: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  return: {
    label: 'Return',
    cls: 'border-teal-200 bg-teal-50 text-teal-700',
  },
  import: {
    label: 'Import',
    cls: 'border-slate-200 bg-slate-100 text-slate-600',
  },
  error: {
    label: 'Error',
    cls: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  statement: {
    label: 'Statement',
    cls: 'border-slate-200 bg-slate-100 text-slate-700',
  },
};

const TYPE_PILL_MAP: Record<PythonValueType, string> = {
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

interface LiveExecutionFlowPanelProps {
  traceResult: LiveTraceResult;
  activeStepIndex: number;
  onChangeStepIndex: (index: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speed: LiveFlowSpeed;
  onChangeSpeed: (speed: LiveFlowSpeed) => void;
  onReset: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onHide?: () => void;
  runtimeResult?: PyodideExecutionResult | null;
  title?: string;
  prevLabel?: string;
  nextLabel?: string;
}

export function LiveExecutionFlowPanel({
  traceResult,
  activeStepIndex,
  onChangeStepIndex,
  isPlaying,
  onTogglePlay,
  speed,
  onChangeSpeed,
  onReset,
  isCollapsed = false,
  onToggleCollapse,
  onHide,
  runtimeResult,
  title = 'Live Execution Flow',
  prevLabel = 'Step Back',
  nextLabel = 'Step Forward',
}: LiveExecutionFlowPanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const steps = traceResult.steps;
  const totalSteps = steps.length;
  const safeIdx = totalSteps > 0 ? Math.min(Math.max(0, activeStepIndex), totalSteps - 1) : 0;
  const activeStep: LiveTraceStep | undefined = steps[safeIdx];

  const badgeMeta = activeStep ? KIND_BADGE_MAP[activeStep.kind] : KIND_BADGE_MAP.statement;
  const errorBannerText =
    traceResult.errorMessage ||
    (runtimeResult?.status === 'error' ? runtimeResult.stderr : undefined);

  return (
    <section
      aria-label="Live Execution Flow"
      className="flex flex-col overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-[0_8px_28px_rgba(15,23,42,0.05)]"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F8FAFC] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-[#1A73E8]" />
          <h2 className="font-display text-sm font-bold text-[#0F172A]">{title}</h2>
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${
              traceResult.source === 'pyodide'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                : 'border-blue-200 bg-blue-50 text-blue-700'
            }`}
          >
            {traceResult.source === 'pyodide' ? 'Pyodide Verified' : 'Live Trace'}
          </span>
          {traceResult.truncated && (
            <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
              Capped 140 steps
            </span>
          )}
        </div>

        {(onToggleCollapse || onHide) && (
          <div className="flex items-center gap-1.5">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
                title={isCollapsed ? 'Expand panel' : 'Collapse panel'}
              >
                {isCollapsed ? (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span>Expand</span>
                  </>
                ) : (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" />
                    <span>Collapse</span>
                  </>
                )}
              </button>
            )}

            {onHide && (
              <button
                type="button"
                onClick={onHide}
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
                title="Hide panel"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Hide</span>
              </button>
            )}
          </div>
        )}
      </div>

      {!isCollapsed && (
        <div className="flex flex-1 flex-col gap-3 p-4">
          {/* Playback Controls & Scrubber */}
          <div className="flex flex-col gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangeStepIndex(Math.max(0, safeIdx - 1))}
                  disabled={totalSteps === 0 || safeIdx === 0}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
                  title="Previous step"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                  <span>{prevLabel}</span>
                </button>

                <button
                  type="button"
                  onClick={onTogglePlay}
                  disabled={totalSteps === 0}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-40 ${
                    isPlaying
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-[#1A73E8] hover:bg-blue-700'
                  }`}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeStepIndex(Math.min(totalSteps - 1, safeIdx + 1))}
                  disabled={totalSteps === 0 || safeIdx >= totalSteps - 1}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40"
                  title="Next step"
                >
                  <span>{nextLabel}</span>
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={onReset}
                  disabled={totalSteps === 0}
                  className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
                  title="Reset to Step 1"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              </div>

              {/* Speed Selector */}
              <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-white p-0.5">
                <Gauge className="ml-1.5 h-3.5 w-3.5 text-slate-400" />
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => onChangeSpeed(opt)}
                    className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                      speed === opt
                        ? 'bg-[#1A73E8] text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt}x
                  </button>
                ))}
              </div>
            </div>

            {/* Step Scrubber */}
            <div className="flex items-center gap-3">
              <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-slate-700">
                {totalSteps > 0 ? `Step ${safeIdx + 1} of ${totalSteps}` : 'Step 0 of 0'}
              </span>
              <input
                type="range"
                aria-label="Execution step scrubber"
                min={0}
                max={Math.max(0, totalSteps - 1)}
                value={safeIdx}
                disabled={totalSteps <= 1}
                onChange={(e) => onChangeStepIndex(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-[#1A73E8] disabled:cursor-not-allowed"
              />
            </div>
          </div>

          {/* Empty State or Active Animated Step Card */}
          {!activeStep ? (
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-4 text-xs text-slate-600">
              Write Python code on the left (for example, a <code className="font-mono font-semibold text-indigo-700">for</code> loop or <code className="font-mono font-semibold text-indigo-700">if/else</code> check) to see each step animated live here.
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStep.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-xl border border-[#E5E7EB] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md border border-blue-200 bg-blue-50 px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-[#1A73E8]">
                      Line {activeStep.line}
                    </span>
                    <span className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeMeta.cls}`}>
                      {badgeMeta.label}
                    </span>
                  </div>
                  <span className="font-display text-xs font-bold text-[#0F172A]">
                    {activeStep.title}
                  </span>
                </div>

                {/* Active Code Line Preview */}
                <div className="mt-2.5 overflow-x-auto rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 font-mono text-xs text-[#0F172A]">
                  {activeStep.codeText || '(line executed)'}
                </div>

                {/* Loop Variable Spotlight (for i in ...) */}
                {activeStep.loopContext && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { scale: 0.97, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-200 bg-indigo-50/75 px-3 py-2"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-indigo-900">
                      <Repeat className="h-3.5 w-3.5 text-indigo-600" />
                      <span>
                        Loop Variable:{' '}
                        <code className="rounded bg-white px-1.5 py-0.5 font-mono text-indigo-700 shadow-2xs">
                          {activeStep.loopContext.variable} = {activeStep.loopContext.value}
                        </code>
                      </span>
                    </div>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-indigo-700">
                      Iter {activeStep.loopContext.iteration}
                      {activeStep.loopContext.totalIterations !== undefined
                        ? ` / ${activeStep.loopContext.totalIterations}`
                        : ''}
                    </span>
                  </motion.div>
                )}

                {/* Condition Branch Evaluator (if / elif / else / while) */}
                {activeStep.conditionContext && (
                  <motion.div
                    initial={prefersReducedMotion ? false : { scale: 0.97, opacity: 0.8 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.18 }}
                    className={`mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                      activeStep.conditionContext.result
                        ? 'border-emerald-200 bg-emerald-50/80'
                        : 'border-rose-200 bg-rose-50/80'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-2 text-xs">
                      <GitBranch
                        className={`h-3.5 w-3.5 shrink-0 ${
                          activeStep.conditionContext.result ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      />
                      <span className="truncate font-mono font-medium text-slate-800">
                        {activeStep.conditionContext.expression}
                      </span>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${
                        activeStep.conditionContext.result
                          ? 'border-emerald-300 bg-white text-emerald-700'
                          : 'border-rose-300 bg-white text-rose-700'
                      }`}
                    >
                      {activeStep.conditionContext.result ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" />
                          <span>True · Enters</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3" />
                          <span>False · Skips</span>
                        </>
                      )}
                    </span>
                  </motion.div>
                )}

                <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                  {activeStep.detail}
                </p>
              </motion.div>
            </AnimatePresence>
          )}

          {/* Error Notice (if syntax/runtime traceback occurred) */}
          {errorBannerText && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/85 p-3 text-xs text-rose-900">
              <div className="flex items-center gap-1.5 font-semibold text-rose-800">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                <span>
                  {traceResult.errorLine
                    ? `Stopped at Line ${traceResult.errorLine} (showing steps traced up to error)`
                    : 'Runtime / Syntax Notice'}
                </span>
              </div>
              <pre className="mt-1.5 max-h-20 overflow-y-auto whitespace-pre-wrap font-mono text-[11px] text-rose-800">
                {errorBannerText}
              </pre>
            </div>
          )}

          {/* Live Variable Table & Output Feed */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {/* Live Variables */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                  <Variable className="h-3.5 w-3.5" />
                  <span>Variables at Step {activeStep ? activeStep.stepNumber : 0}</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  {activeStep?.variables.length ?? 0}
                </span>
              </div>

              <div className="mt-2 max-h-40 space-y-1.5 overflow-y-auto pr-0.5">
                {!activeStep || activeStep.variables.length === 0 ? (
                  <p className="py-2 text-xs text-slate-500">No variables assigned yet at this step.</p>
                ) : (
                  activeStep.variables.map((v) => (
                    <motion.div
                      key={`${v.name}-${v.value}`}
                      initial={
                        !prefersReducedMotion && (v.isNew || v.isMutated)
                          ? { opacity: 0.6, x: -3 }
                          : false
                      }
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.16 }}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                        v.isMutated
                          ? 'border-amber-200 bg-amber-50/75'
                          : v.isNew
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : 'border-[#E5E7EB] bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="flex items-center gap-1.5 font-semibold text-[#0F172A]">
                          <span>{v.name}</span>
                          <span className={`rounded border px-1 py-0.2 text-[9px] font-semibold ${TYPE_PILL_MAP[v.type]}`}>
                            {v.type}
                          </span>
                        </span>
                        {(v.isNew || v.isMutated) && (
                          <span
                            className={`text-[9px] font-bold uppercase ${
                              v.isMutated ? 'text-amber-700' : 'text-emerald-700'
                            }`}
                          >
                            {v.isMutated ? 'CHANGED' : 'NEW'}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 truncate text-slate-700" title={v.value}>
                        {v.isMutated && v.prevValue !== undefined ? (
                          <span className="inline-flex items-center gap-1">
                            <span className="text-slate-400 line-through">{v.prevValue}</span>
                            <ArrowRight className="h-3 w-3 shrink-0 text-amber-600" />
                            <span className="font-semibold text-emerald-700">{v.value}</span>
                          </span>
                        ) : (
                          v.value
                        )}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Live Output Feed */}
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3">
              <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Console Output So Far</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums text-slate-500">
                  {activeStep?.consoleLines.length ?? 0} lines
                </span>
              </div>

              <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-[#E5E7EB] bg-white p-2 font-mono text-[11px]">
                {!activeStep || activeStep.consoleLines.length === 0 ? (
                  <p className="py-1 font-sans text-xs text-slate-500">
                    Nothing printed yet up to this step.
                  </p>
                ) : (
                  activeStep.consoleLines.map((ln, idx) => {
                    const isFresh =
                      activeStep.printOutput !== undefined &&
                      idx === activeStep.consoleLines.length - 1;
                    return (
                      <div
                        key={`${idx}-${ln}`}
                        className={`rounded px-1.5 py-0.5 whitespace-pre-wrap break-all ${
                          isFresh
                            ? 'bg-emerald-50 font-semibold text-emerald-800'
                            : 'text-slate-700'
                        }`}
                      >
                        {ln}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
