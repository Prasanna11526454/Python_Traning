import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookMarked,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  FlaskConical,
  Gauge,
  Layers,
  Lightbulb,
  List,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { ExecutionStep, Lesson, PythonModule } from '@/src/types/curriculum';
import { GLOSSARY_TERMS } from '@/src/data/glossary';
import { LESSON_W3_GFG_GUIDES } from '@/src/data/w3gfgReference';
import { useLearning } from '@/src/context/LearningContext';
import { inferPythonType } from '@/src/utils/executionTracer';
import { PythonToken, tokenizePythonLine } from '@/src/utils/pythonHelpers';
import { ArchitectureCanvas } from '@/src/components/ArchitectureCanvas';
import { CodeExplorer } from '@/src/components/CodeExplorer';
import type { TimelineSpeed } from '@/src/components/ExecutionTimeline';

export type LessonStage = 'overview' | 'code-demo' | 'flow' | 'summary';

const LESSON_STAGES: { id: LessonStage; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Overview & Analogy', icon: Lightbulb },
  { id: 'code-demo', label: 'Code & Live Demo', icon: Code2 },
  { id: 'flow', label: 'Execution Flow', icon: Cpu },
  { id: 'summary', label: 'Mistakes & Summary', icon: CheckCircle2 },
];

const TOKEN_COLOR_CLASS: Record<PythonToken['kind'], string> = {
  plain: 'text-slate-900',
  keyword: 'font-semibold text-indigo-700',
  builtin: 'text-sky-700',
  string: 'text-emerald-700',
  number: 'text-amber-700',
  comment: 'italic text-slate-500',
  operator: 'text-slate-700',
};

interface LessonContentPanelProps {
  lesson: Lesson;
  module?: PythonModule;
  nextLesson?: Lesson;
  nextModule?: PythonModule;
  onSwitchMode?: (mode: 'learn' | 'architecture' | 'code' | 'sandbox') => void;
  activeStage?: LessonStage;
  onChangeStage?: (stage: LessonStage) => void;
  scrollAll?: boolean;
  onToggleScrollAll?: () => void;
  steps?: ExecutionStep[];
  activeStepIndex?: number;
  onChangeStepIndex?: (index: number) => void;
  isPlaying?: boolean;
  onTogglePlay?: () => void;
  playSpeed?: TimelineSpeed;
  onChangeSpeed?: (speed: TimelineSpeed) => void;
  selectedLine?: number | null;
  onSelectLine?: (line: number) => void;
  prevVarMap?: Record<string, string>;
  changedVarKeys?: string[];
}

export function LessonContentPanel({
  lesson,
  module,
  nextLesson,
  nextModule,
  onSwitchMode,
  activeStage: controlledStage,
  onChangeStage,
  scrollAll = false,
  onToggleScrollAll,
  steps: providedSteps,
  activeStepIndex = 0,
  onChangeStepIndex,
  isPlaying = false,
  onTogglePlay,
  playSpeed = 1,
  onChangeSpeed,
  selectedLine = null,
  onSelectLine,
  prevVarMap = {},
  changedVarKeys = [],
}: LessonContentPanelProps) {
  const { progress, toggleLessonComplete } = useLearning();
  const [internalStage, setInternalStage] = useState<LessonStage>('overview');
  const [copiedCode, setCopiedCode] = useState(false);

  const stage = controlledStage ?? internalStage;
  const setStage = (next: LessonStage) => {
    if (onChangeStage) onChangeStage(next);
    else setInternalStage(next);
  };

  const steps = providedSteps ?? lesson.architecture.steps;
  const activeStep = steps[activeStepIndex] || steps[0];

  const linkedTerms = GLOSSARY_TERMS.filter((t) => lesson.glossaryTermIds.includes(t.id));
  const guide = LESSON_W3_GFG_GUIDES[lesson.id];
  const isLessonCompleted = progress.completedLessonIds.includes(lesson.id);

  const starterLines = guide?.starterExample ? guide.starterExample.code.split('\n') : [];
  const summaryBullets =
    lesson.summaryPoints && lesson.summaryPoints.length > 0
      ? lesson.summaryPoints
      : lesson.detailedTheory.beginner.slice(0, 3);

  const stageIdx = LESSON_STAGES.findIndex((s) => s.id === stage);
  const prevStage = stageIdx > 0 ? LESSON_STAGES[stageIdx - 1] : null;
  const nextStage = stageIdx < LESSON_STAGES.length - 1 ? LESSON_STAGES[stageIdx + 1] : null;

  const handleCopyStarter = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const renderOverviewStage = () => (
    <div className="space-y-4">
      {(lesson.comingSoon || lesson.isSimulatedData) && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 text-xs">
          {lesson.comingSoon && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              Coming Soon: Live OAuth Deep-Dive Preview
            </span>
          )}
          {lesson.isSimulatedData && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-mono text-[11px] font-medium text-blue-700">
              Safe Practice Simulation
            </span>
          )}
          <span className="text-slate-600">
            All server names, CPU numbers, and sample files here are safe practice examples—nothing touches a real server.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Column: Goal, Analogy, Simple Explanation, Real-World Usage */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
                <Target className="h-4 w-4" />
                <span>What You Will Learn</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-slate-600">
                <span>{lesson.difficulty}</span>
                {lesson.track && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-violet-700">{lesson.track}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>~{lesson.estimatedMinutes} min</span>
              </div>
            </div>
            <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-900">
              {lesson.learningObjective || lesson.subtitle}
            </p>
          </div>

          {guide?.analogy && (
            <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50/90 via-indigo-50/75 to-violet-50/75 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <Sparkles className="h-4 w-4" />
                <span>Real-Life Analogy</span>
              </div>
              <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
                {guide.analogy}
              </p>
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
              <Lightbulb className="h-4 w-4" />
              <span>Simple Explanation</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">{lesson.whatIsIt.beginner}</p>
            <p className="border-t border-[#E5E7EB] pt-3 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-[#1A73E8]">Extra Detail: </span>
              {lesson.whatIsIt.technical}
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
              <Briefcase className="h-4 w-4" />
              <span>Where You Use This in Real Life</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">{lesson.realWorldExample}</p>
            <div className="flex flex-wrap gap-2 text-xs text-slate-600">
              {lesson.whereUsed.map((useCase, i) => (
                <span key={i}>
                  {i > 0 && <span className="mr-2 text-slate-400">·</span>}
                  {useCase}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Remember This, Why It Matters, Quick Syntax & Starter */}
        <div className="space-y-4 lg:col-span-6">
          {guide?.rememberThis && guide.rememberThis.length > 0 && (
            <div className="rounded-2xl border border-amber-200/90 bg-amber-50/75 p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-800">
                <BookmarkCheck className="h-4 w-4" />
                <span>Remember This</span>
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {guide.rememberThis.map((tip, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-xs leading-relaxed text-slate-800"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-3 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-600">
              <Cpu className="h-4 w-4" />
              <span>Why It Matters &amp; Behind the Scenes</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">{lesson.whyItMatters.beginner}</p>
            <p className="border-t border-[#E5E7EB] pt-3 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-violet-700">Behind the Scenes: </span>
              {lesson.internalExecution.beginner}
            </p>
          </div>

          <div className="space-y-3.5 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
                <Code2 className="h-4 w-4" />
                <span>Quick Syntax &amp; Starter Example</span>
              </div>
              <button
                type="button"
                onClick={() => handleCopyStarter(lesson.syntaxPattern)}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
              >
                {copiedCode ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <pre className="overflow-x-auto rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-slate-900">
              {lesson.syntaxPattern}
            </pre>

            {guide?.starterExample && (
              <div className="border-t border-[#E5E7EB] pt-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-emerald-700">
                    {guide.starterExample.title}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">Quick Starter</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {guide.starterExample.explanation}
                </p>
                <div className="mt-2 overflow-x-auto rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 font-mono text-xs leading-relaxed">
                  {starterLines.map((lineText, idx) => {
                    const tokens = tokenizePythonLine(lineText);
                    return (
                      <div key={idx} className="flex gap-3 rounded px-1 hover:bg-white/70">
                        <span className="w-4 shrink-0 select-none text-right text-slate-400 tabular-nums">
                          {idx + 1}
                        </span>
                        <span className="whitespace-pre">
                          {tokens.map((tok, tIdx) => (
                            <span key={tIdx} className={TOKEN_COLOR_CLASS[tok.kind]}>
                              {tok.text}
                            </span>
                          ))}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {guide && guide.typesUsed.length > 0 && (
              <div className="border-t border-[#E5E7EB] pt-3">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                  <Layers className="h-3.5 w-3.5 text-[#1A73E8]" />
                  <span>Key Building Blocks</span>
                </div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {guide.typesUsed.map((t) => (
                    <div
                      key={t.typeName}
                      className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-blue-700">
                          {t.typeName}
                        </span>
                        <span className="font-mono text-[10px] text-slate-500">{t.category}</span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                        {t.easyMeaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderCodeDemoStage = () => (
    <CodeExplorer
      lesson={lesson}
      activeStep={activeStep}
      selectedLine={selectedLine}
      onSelectLine={onSelectLine ?? (() => {})}
    />
  );

  const renderFlowStage = () => (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
      {/* Left: Interactive Architecture / Pipeline Diagram + Playback Controls */}
      <div className="flex flex-col gap-3 lg:col-span-7">
        <div className="h-[360px] sm:h-[400px]">
          <ArchitectureCanvas
            title={lesson.architecture.title}
            nodes={lesson.architecture.nodes}
            edges={lesson.architecture.edges}
            activeNodeIds={activeStep?.activeNodeIds || []}
            activeEdgeIds={activeStep?.activeEdgeIds || []}
            onSelectNode={(nodeId) => {
              const matchingIdx = steps.findIndex((s) => s.activeNodeIds.includes(nodeId));
              if (matchingIdx >= 0 && onChangeStepIndex) {
                onChangeStepIndex(matchingIdx);
              }
            }}
          />
        </div>

        {/* Inline Step Playback Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStepIndex?.(Math.max(0, activeStepIndex - 1))}
              disabled={activeStepIndex <= 0}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <SkipBack className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-colors ${
                isPlaying ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#1A73E8] hover:bg-blue-700'
              }`}
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => onChangeStepIndex?.(Math.min(steps.length - 1, activeStepIndex + 1))}
              disabled={activeStepIndex >= steps.length - 1}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              <span>Next</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onChangeStepIndex?.(0)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-lg border border-[#E5E7EB] bg-[#F8FAFC] p-0.5">
              <Gauge className="ml-1 h-3.5 w-3.5 text-slate-400" />
              {([0.5, 1, 2] as TimelineSpeed[]).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => onChangeSpeed?.(sp)}
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold transition-colors ${
                    playSpeed === sp
                      ? 'bg-[#1A73E8] text-white'
                      : 'text-slate-600 hover:bg-slate-200/60'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>

            <span className="font-mono text-xs font-semibold tabular-nums text-slate-600">
              Step {activeStepIndex + 1} / {steps.length}
            </span>
          </div>
        </div>
      </div>

      {/* Right: Active Step Details + Step-by-Step Story + Screen Output */}
      <div className="flex flex-col gap-4 lg:col-span-5">
        {activeStep && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#1A73E8]">
                Active Step · {activeStep.title}
              </span>
              <Link
                to={`/roadmap?module=${lesson.moduleId}&lesson=${lesson.id}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A73E8] hover:underline"
              >
                <Activity className="h-3 w-3" />
                <span>Full Step Visualizer</span>
              </Link>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-800">{activeStep.beginnerNote}</p>

            {Object.keys(activeStep.variables).length > 0 && (
              <div className="mt-3 space-y-1.5 border-t border-[#E5E7EB] pt-3">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                  Variables at This Step
                </div>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {Object.entries(activeStep.variables).map(([k, v]) => {
                    const isChanged = changedVarKeys.includes(k);
                    const prevVal = prevVarMap[k];
                    const isMutated = isChanged && prevVal !== undefined;
                    return (
                      <div
                        key={k}
                        className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] ${
                          isChanged
                            ? 'border-emerald-300 bg-emerald-50/50'
                            : 'border-[#E5E7EB] bg-[#F8FAFC]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-semibold text-blue-700">{k}</span>
                          <span className="text-[9px] uppercase text-slate-500">
                            {inferPythonType(v)}
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-slate-800">
                          {isMutated ? `${prevVal} → ${v}` : v}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {guide && (
          <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              What Happens Step by Step
            </div>
            <ol className="mt-2.5 space-y-2">
              {guide.stepByStep.map((stepText, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2 text-xs leading-relaxed text-slate-800"
                >
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded bg-emerald-100 font-mono text-[10px] font-bold text-emerald-700">
                    {idx + 1}
                  </span>
                  <span>{stepText.replace(/^Step \d+:\s*/i, '')}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            <Terminal className="h-3.5 w-3.5" />
            <span>Expected Screen Output</span>
          </div>
          <pre className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3 font-mono text-xs leading-relaxed text-slate-900">
            {lesson.expectedOutput}
          </pre>
        </div>
      </div>
    </div>
  );

  const renderSummaryStage = () => (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Common Mistakes & Good Habits */}
      <div className="space-y-4 lg:col-span-6">
        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
            <AlertCircle className="h-4 w-4" />
            <span>Common Mistakes &amp; Quick Fixes</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {lesson.commonMistakes.map((cm, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3"
              >
                <div className="text-xs font-semibold text-rose-700">Mistake: {cm.mistake}</div>
                <div className="mt-1 text-xs text-emerald-700">Fix: {cm.fix}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#1A73E8]">
            <CheckCircle2 className="h-4 w-4" />
            <span>Good Habits to Build</span>
          </div>
          <ul className="mt-3 space-y-2">
            {(lesson.bestPractices && lesson.bestPractices.length > 0
              ? lesson.bestPractices
              : lesson.detailedTheory.beginner
            ).map((bp, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-2.5 text-xs leading-relaxed text-slate-800"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{bp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right: Summary, Word Guide Terms & External References */}
      <div className="space-y-4 lg:col-span-6">
        <div className="space-y-4 rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1A73E8]">
              <BookMarked className="h-4 w-4" />
              <span>Quick Summary &amp; Key Words</span>
            </div>
            <Link to="/glossary" className="text-xs font-semibold text-[#1A73E8] hover:underline">
              Full Word Guide →
            </Link>
          </div>

          <ul className="space-y-2">
            {summaryBullets.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs leading-relaxed text-slate-800">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {linkedTerms.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 border-t border-[#E5E7EB] pt-3.5 sm:grid-cols-2">
              {linkedTerms.map((term) => (
                <div
                  key={term.id}
                  className="rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] p-3"
                >
                  <div className="text-xs font-bold text-slate-900">{term.term}</div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-700">
                    {term.beginnerExplanation}
                  </p>
                </div>
              ))}
            </div>
          )}

          {lesson.connectionToNext && (
            <div className="border-t border-[#E5E7EB] pt-3 text-xs leading-relaxed text-slate-700">
              <span className="font-semibold text-[#1A73E8]">What Comes Next: </span>
              {lesson.connectionToNext}
            </div>
          )}
        </div>

        {guide && guide.references.length > 0 && (
          <div className="rounded-2xl border border-blue-200/80 bg-[#F8FAFC] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
                <BookOpen className="h-4 w-4" />
                <span>Learn More &amp; External References</span>
              </div>
              <span className="text-[11px] text-slate-600">W3Schools &amp; GeeksforGeeks</span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {guide.references.map((ref) => {
                const isW3 = ref.source === 'W3Schools';
                return (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[#E5E7EB] bg-white p-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <div
                        className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                          isW3 ? 'text-emerald-700' : 'text-blue-700'
                        }`}
                      >
                        {ref.source}
                      </div>
                      <div className="mt-0.5 truncate text-xs font-semibold text-slate-900 group-hover:text-blue-700">
                        {ref.title}
                      </div>
                    </div>
                    <ExternalLink className="h-4 w-4 shrink-0 text-slate-400 transition-colors group-hover:text-blue-600" />
                  </a>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderBottomActionBar = () => (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-[#E5E7EB] bg-white px-4 py-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
      <div className="flex flex-wrap items-center gap-2">
        {!scrollAll && prevStage && (
          <button
            type="button"
            onClick={() => setStage(prevStage.id)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E7EB] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{prevStage.label}</span>
          </button>
        )}

        {!scrollAll && nextStage && (
          <button
            type="button"
            onClick={() => setStage(nextStage.id)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1A73E8] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
          >
            <span>Next: {nextStage.label}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}

        {onSwitchMode && lesson.sandboxType && (
          <button
            type="button"
            onClick={() => onSwitchMode('sandbox')}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-[#1A73E8]"
          >
            <FlaskConical className="h-3.5 w-3.5 text-[#1A73E8]" />
            <span>Try Interactive Simulator</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => toggleLessonComplete(lesson.id)}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
            isLessonCompleted
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'border-[#E5E7EB] bg-white text-slate-700 hover:border-blue-400 hover:text-[#1A73E8]'
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{isLessonCompleted ? 'Completed' : 'Mark Complete'}</span>
        </button>

        {module && nextLesson ? (
          <Link
            to={`/modules/${module.id}/learn/${nextLesson.id}`}
            className="gemini-gradient-bg inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
          >
            <span>Next Lesson: {nextLesson.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : nextModule ? (
          <Link
            to={`/modules/${nextModule.id}`}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <span>Next Module: {nextModule.title}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        ) : (
          <Link
            to="/modules"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <span>Return to 3D Modules Shelf</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className={scrollAll ? 'space-y-6' : 'flex flex-1 min-h-0 flex-col gap-3.5'}>
      {/* Section Switcher Bar + "All Sections (Scroll)" Toggle */}
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E5E7EB] bg-white p-1.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
        <div className="flex flex-wrap items-center gap-1">
          {LESSON_STAGES.map((item) => {
            const Icon = item.icon;
            const active = !scrollAll && stage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (scrollAll && onToggleScrollAll) onToggleScrollAll();
                  setStage(item.id);
                }}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1A73E8] text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {onToggleScrollAll && (
          <button
            type="button"
            onClick={onToggleScrollAll}
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              scrollAll
                ? 'border-blue-300 bg-blue-50 text-[#1A73E8]'
                : 'border-[#E5E7EB] bg-[#F8FAFC] text-slate-600 hover:border-blue-300 hover:text-slate-900'
            }`}
            title="Switch between focused section view and classic continuous scroll"
          >
            <List className="h-3.5 w-3.5" />
            <span>{scrollAll ? 'Focused View' : 'All Sections (Scroll)'}</span>
          </button>
        )}
      </div>

      {scrollAll ? (
        <div className="space-y-6">
          {renderOverviewStage()}
          {renderCodeDemoStage()}
          {renderFlowStage()}
          {renderSummaryStage()}
          {renderBottomActionBar()}
        </div>
      ) : (
        <>
          <div className="flex-1 min-h-0 lg:overflow-y-auto lg:pr-0.5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${lesson.id}-${stage}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              >
                {stage === 'overview' && renderOverviewStage()}
                {stage === 'code-demo' && renderCodeDemoStage()}
                {stage === 'flow' && renderFlowStage()}
                {stage === 'summary' && renderSummaryStage()}
              </motion.div>
            </AnimatePresence>
          </div>
          {renderBottomActionBar()}
        </>
      )}
    </div>
  );
}
