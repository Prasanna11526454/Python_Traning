import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BookmarkCheck,
  BookMarked,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  ExternalLink,
  FlaskConical,
  Layers,
  Lightbulb,
  ListOrdered,
  Play,
  Sparkles,
  Target,
  Terminal,
} from 'lucide-react';
import { Lesson, PythonModule } from '@/src/types/curriculum';
import { GLOSSARY_TERMS } from '@/src/data/glossary';
import { LESSON_W3_GFG_GUIDES } from '@/src/data/w3gfgReference';
import { useLearning } from '@/src/context/LearningContext';

interface LessonContentPanelProps {
  lesson: Lesson;
  module?: PythonModule;
  nextLesson?: Lesson;
  nextModule?: PythonModule;
  onSwitchMode?: (mode: 'learn' | 'architecture' | 'code' | 'sandbox') => void;
}

export function LessonContentPanel({
  lesson,
  module,
  nextLesson,
  nextModule,
  onSwitchMode,
}: LessonContentPanelProps) {
  const { progress, toggleLessonComplete } = useLearning();

  const linkedTerms = GLOSSARY_TERMS.filter((t) => lesson.glossaryTermIds.includes(t.id));
  const guide = LESSON_W3_GFG_GUIDES[lesson.id];
  const isLessonCompleted = progress.completedLessonIds.includes(lesson.id);

  const codeLines = lesson.code.split('\n');
  const starterLines = guide?.starterExample ? guide.starterExample.code.split('\n') : [];
  const summaryBullets =
    lesson.summaryPoints && lesson.summaryPoints.length > 0
      ? lesson.summaryPoints
      : lesson.detailedTheory.beginner.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Context Banners: Coming Soon & Simulated Data */}
      {(lesson.comingSoon || lesson.isSimulatedData) && (
        <div className="gemini-card flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 text-xs">
          {lesson.comingSoon && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 font-mono text-[11px] font-semibold text-amber-800">
              <Sparkles className="h-3.5 w-3.5" />
              Coming Soon: Live OAuth Deep-Dive Preview
            </span>
          )}
          {lesson.isSimulatedData && (
            <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 font-mono text-[11px] font-medium text-blue-700">
              Safe Practice Simulation
            </span>
          )}
          <span className="text-slate-600">
            All server names, CPU numbers, and sample files here are safe practice examples—nothing touches a real server.
          </span>
        </div>
      )}

      {/* SECTION 1: Learning Objective */}
      <div className="gemini-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Target className="h-4 w-4" />
            <span>1. What You Will Learn</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-600">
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

      {/* SECTION 2: Analogy First + Simple Explanation + Remember This */}
      <div className="space-y-4">
        {guide?.analogy && (
          <div className="rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-violet-50/80 p-5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <Sparkles className="h-4 w-4" />
              <span>Real-Life Analogy</span>
            </div>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-900">
              {guide.analogy}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="gemini-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Lightbulb className="h-4 w-4" />
              <span>2. Simple Explanation</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">
              {lesson.whatIsIt.beginner}
            </p>
            <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-blue-700">Extra Detail: </span>
              {lesson.whatIsIt.technical}
            </p>
          </div>

          <div className="gemini-card rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-violet-600">
              <Cpu className="h-4 w-4" />
              <span>Why It Matters &amp; Behind the Scenes</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-800">
              {lesson.whyItMatters.beginner}
            </p>
            <p className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-600">
              <span className="font-semibold text-violet-700">Behind the Scenes: </span>
              {lesson.internalExecution.beginner}
            </p>
          </div>
        </div>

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
      </div>

      {/* SECTION 3: Real-World IT Operations Application & Data Types */}
      <div className="gemini-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          <Briefcase className="h-4 w-4" />
          <span>3. Where You Use This in Real Life</span>
        </div>
        <p className="text-sm leading-relaxed text-slate-800">
          {lesson.realWorldExample}
        </p>
        <div className="flex flex-wrap gap-2 text-xs text-slate-600">
          {lesson.whereUsed.map((useCase, i) => (
            <span key={i}>
              {i > 0 && <span className="mr-2 text-slate-400">·</span>}
              {useCase}
            </span>
          ))}
        </div>

        {guide && (
          <div className="border-t border-slate-200 pt-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
              <Layers className="h-4 w-4" />
              <span>Key Building Blocks Used Here</span>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {guide.typesUsed.map((t) => (
                <div
                  key={t.typeName}
                  className="rounded-xl border border-slate-200 bg-slate-50/85 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-blue-700">
                      {t.typeName}
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      {t.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
                    {t.easyMeaning}
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px] text-slate-900">
                    {t.example}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 4: Syntax Pattern & Quick 3-6 Line Starter Example */}
      <div className="gemini-card rounded-2xl p-5 space-y-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Code2 className="h-4 w-4" />
            <span>4. Quick Syntax Pattern</span>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-[#F1F5F9] p-4 font-mono text-xs leading-relaxed text-slate-900">
            {lesson.syntaxPattern}
          </pre>
        </div>

        {guide?.starterExample && (
          <div className="border-t border-slate-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                <Sparkles className="h-4 w-4" />
                <span>{guide.starterExample.title}</span>
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                Start simple first
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700">
              {guide.starterExample.explanation}
            </p>
            <div className="mt-2.5 overflow-auto rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-3 font-mono text-xs leading-relaxed">
              {starterLines.map((lineText, idx) => (
                <div key={idx} className="flex gap-3 rounded px-1 hover:bg-white/70">
                  <span className="w-5 shrink-0 select-none text-right text-slate-400 tabular-nums">
                    {idx + 1}
                  </span>
                  <span className="whitespace-pre text-slate-900">{lineText || ' '}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 5: Complete IT Operations Example */}
      <div className="gemini-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Terminal className="h-4 w-4" />
            <span>5. Complete IT Operations Example ({lesson.sourceFile})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('code')}
                className="gemini-gradient-bg inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-transform duration-150 hover:-translate-y-0.5"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Edit &amp; Run in Code Lab</span>
              </button>
            )}
            <Link
              to="/editor"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-600"
            >
              <Code2 className="h-3.5 w-3.5 text-blue-600" />
              <span>Open Code Editor</span>
            </Link>
          </div>
        </div>

        <div className="mt-3 max-h-80 overflow-auto rounded-xl border border-slate-200 bg-[#F1F5F9] p-3 font-mono text-xs leading-relaxed">
          {codeLines.map((lineText, idx) => (
            <div key={idx} className="flex gap-3 rounded px-1 hover:bg-white/80">
              <span className="w-6 shrink-0 select-none text-right text-slate-400 tabular-nums">
                {idx + 1}
              </span>
              <span className="whitespace-pre text-slate-900">{lineText || ' '}</span>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 6: Line-by-Line Explanation */}
      <div className="gemini-card rounded-2xl p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
          <ListOrdered className="h-4 w-4" />
          <span>6. Line-by-Line Explanation</span>
        </div>

        <div className="mt-3 space-y-2.5">
          {lesson.lineExplanations.map((le) => (
            <div
              key={le.line}
              className="rounded-xl border border-slate-200 bg-slate-50/85 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-md bg-blue-100/80 px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700">
                  Line {le.line}
                </span>
                {le.variables && Object.keys(le.variables).length > 0 && (
                  <span className="font-mono text-[11px] font-medium text-violet-700">
                    {Object.entries(le.variables)
                      .map(([k, v]) => `${k} = ${v}`)
                      .join(' · ')}
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs font-medium leading-relaxed text-slate-900">
                {le.beginner}
              </p>
              {le.technical && le.technical !== le.beginner && (
                <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                  {le.technical}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 7: Interactive Visualization / Architecture Diagram */}
      <div className="gemini-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
            <Cpu className="h-4 w-4" />
            <span>7. See How the Code Flows</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onSwitchMode && (
              <button
                type="button"
                onClick={() => onSwitchMode('architecture')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition-colors hover:bg-blue-100"
              >
                <span>Open Flow Diagram</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
            {onSwitchMode && lesson.sandboxType && (
              <button
                type="button"
                onClick={() => onSwitchMode('sandbox')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-400 hover:text-blue-600"
              >
                <FlaskConical className="h-3.5 w-3.5 text-blue-600" />
                <span>Try Interactive Simulator</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-600">
          <span className="font-semibold text-slate-900">{lesson.architecture.title}</span> —{' '}
          {lesson.architecture.steps.length} easy-to-follow steps across{' '}
          {lesson.architecture.nodes.length} building blocks.
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {lesson.architecture.nodes.map((node, idx) => (
            <div
              key={node.id}
              className="rounded-xl border border-slate-200 bg-slate-50/85 px-3 py-2.5"
            >
              <div className="flex items-center justify-between font-mono text-[10px] text-slate-500">
                <span>STEP 0{idx + 1}</span>
                <span className="font-semibold uppercase text-violet-600">{node.category}</span>
              </div>
              <div className="mt-1 text-xs font-bold text-slate-900">{node.label}</div>
              <div className="mt-0.5 font-mono text-[11px] text-slate-600">{node.sublabel}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 8: Expected Output & Step-by-Step Trace */}
      <div className="gemini-card rounded-2xl p-5 space-y-4">
        <div className="font-mono text-xs font-semibold uppercase tracking-wider text-emerald-700">
          8. What Prints on Screen &amp; Step-by-Step Flow
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#F1F5F9] p-4">
            <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
              Screen Output
            </div>
            <pre className="mt-2.5 max-h-56 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-900">
              {lesson.expectedOutput}
            </pre>
          </div>

          {guide && (
            <div className="space-y-2">
              <div className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                What Happens Step by Step
              </div>
              <ol className="space-y-2">
                {guide.stepByStep.map((stepText, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/85 px-3 py-2 text-xs leading-relaxed text-slate-800"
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
        </div>
      </div>

      {/* SECTION 9: Common Mistakes & Good Habits */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="gemini-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-600">
            <AlertCircle className="h-4 w-4" />
            <span>9. Common Mistakes &amp; Quick Fixes</span>
          </div>
          <div className="mt-3 space-y-2.5">
            {lesson.commonMistakes.map((cm, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-slate-50/85 p-3"
              >
                <div className="text-xs font-semibold text-rose-700">
                  Mistake: {cm.mistake}
                </div>
                <div className="mt-1 text-xs text-emerald-700">
                  Fix: {cm.fix}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="gemini-card rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-600">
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
                className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50/85 px-3 py-2.5 text-xs leading-relaxed text-slate-800"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{bp}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* SECTION 10: Lesson Summary & Key Terms */}
      <div className="gemini-card rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-blue-600">
            <BookMarked className="h-4 w-4" />
            <span>10. Quick Summary &amp; Key Words</span>
          </div>
          <Link to="/glossary" className="text-xs font-semibold text-blue-600 hover:underline">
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
          <div className="grid grid-cols-1 gap-3 border-t border-slate-200 pt-4 md:grid-cols-2">
            {linkedTerms.map((term) => (
              <div
                key={term.id}
                className="rounded-xl border border-slate-200 bg-slate-50/85 p-3.5"
              >
                <div className="text-xs font-bold text-slate-900">{term.term}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                  {term.beginnerExplanation}
                </p>
              </div>
            ))}
          </div>
        )}

        {lesson.connectionToNext && (
          <div className="border-t border-slate-200 pt-3 text-xs leading-relaxed text-slate-700">
            <span className="font-semibold text-blue-600">What Comes Next: </span>
            {lesson.connectionToNext}
          </div>
        )}
      </div>

      {/* Prominent Bottom Card: Learn More & External References (W3Schools + GeeksforGeeks) */}
      {guide && guide.references.length > 0 && (
        <div className="gemini-feature-card rounded-2xl p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-blue-700">
              <BookOpen className="h-4 w-4" />
              <span>Learn More &amp; External References</span>
            </div>
            <span className="text-[11px] text-slate-600">
              Official beginner guides on W3Schools &amp; GeeksforGeeks
            </span>
          </div>

          <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {guide.references.map((ref) => {
              const isW3 = ref.source === 'W3Schools';
              return (
                <a
                  key={ref.url}
                  href={ref.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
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

      {/* SECTION 11: Next Lesson Navigation & Completion */}
      <div className="gemini-card flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={() => toggleLessonComplete(lesson.id)}
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all duration-150 ${
            isLessonCompleted
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'border-slate-200 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-600'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>{isLessonCompleted ? 'Completed (Click to Undo)' : 'Mark Lesson Complete'}</span>
        </button>

        {module && nextLesson ? (
          <Link
            to={`/modules/${module.id}/learn/${nextLesson.id}`}
            className="gemini-gradient-bg inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5"
          >
            <span>Next Lesson: {nextLesson.title}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : nextModule ? (
          <Link
            to={`/modules/${nextModule.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-500"
          >
            <span>Next Module: {nextModule.title}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        ) : (
          <Link
            to="/modules"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-transform duration-150 hover:-translate-y-0.5 hover:bg-emerald-500"
          >
            <span>Return to 3D Modules Shelf</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
