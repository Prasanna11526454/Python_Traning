import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  FileCode,
  Play,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { getModuleById } from '@/src/data/modules';
import { useLearning } from '@/src/context/LearningContext';

export function ModuleOverviewPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { progress, getModuleProgress } = useLearning();
  const module = getModuleById(moduleId);

  if (!module) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-slate-900">
          Module Not Found
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          We could not find that module in Python World.
        </p>
        <Link
          to="/modules"
          className="gemini-gradient-bg mt-6 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white"
        >
          Back to 3D Modules
        </Link>
      </div>
    );
  }

  const firstLesson = module.lessons[0];
  const modProg = getModuleProgress(module);

  const resumeLesson =
    module.lessons.find((l) => !progress.completedLessonIds.includes(l.id)) || firstLesson;

  return (
    <div className="min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px] space-y-8">
        <Link
          to="/modules"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition-colors hover:text-blue-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to 3D Modules</span>
        </Link>

        {/* Focused Hero Banner + Source Files */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          className="gemini-feature-card relative overflow-hidden rounded-2xl p-6 sm:p-8"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full opacity-25 blur-3xl"
            style={{ backgroundColor: module.accentColor }}
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                <span className="font-bold uppercase tracking-wider" style={{ color: module.spineColor }}>
                  Module {String(module.number).padStart(2, '0')}
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-700">{module.phase}</span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-600">{module.difficulty}</span>
                <span className="text-slate-400">·</span>
                <span className="inline-flex items-center gap-1 text-slate-600">
                  <Clock className="h-3 w-3" />
                  {module.estimatedTime}
                </span>
                <span
                  className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${
                    modProg.status === 'Completed'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                      : modProg.status === 'In Progress'
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-slate-100 text-slate-600'
                  }`}
                >
                  {modProg.status} ({modProg.completionPct}%)
                </span>
              </div>

              <h1 className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-slate-900">
                {module.title}
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {module.description}
              </p>

              <div className="mt-4 max-w-md">
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 shadow-inner">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${modProg.completionPct}%` }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="gemini-progress-fill h-full rounded-full"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                  onClick={() => navigate(`/modules/${module.id}/learn/${resumeLesson.id}`)}
                  className="gemini-gradient-bg gemini-shimmer-btn inline-flex items-center gap-2 whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-[0_6px_20px_rgba(37,99,235,0.28)]"
                >
                  <Play className="h-4 w-4" />
                  <span>{modProg.status === 'Not Started' ? 'Start Module' : 'Continue Module'}</span>
                </motion.button>

                <Link
                  to="/editor"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600"
                >
                  <Code2 className="h-4 w-4 text-blue-600" />
                  <span>Open Code Editor</span>
                </Link>
              </div>
            </div>

            {/* Project Files Box */}
            <div className="w-full shrink-0 rounded-xl border border-slate-200 bg-slate-50/90 p-4 lg:w-72">
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-wider text-blue-600">
                <FileCode className="h-3.5 w-3.5" />
                <span>Source Files Covered</span>
              </div>
              <div className="mt-3 space-y-2">
                {module.sourceFiles.map((file) => (
                  <div
                    key={file}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-800"
                  >
                    <Terminal className="h-3.5 w-3.5 shrink-0 text-blue-600" />
                    <span className="truncate">{file}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Objectives */}
        <div className="gemini-card rounded-2xl p-6">
          <h2 className="font-display text-base font-bold text-slate-900">
            What You Will Understand
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {module.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Lessons List */}
        <div className="gemini-card rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Lessons ({module.lessons.length})
            </h2>
            <span className="font-mono text-xs text-slate-600 tabular-nums">
              {modProg.completedLessons}/{modProg.totalLessons} completed
            </span>
          </div>

          <div className="mt-4 divide-y divide-slate-200/80">
            {module.lessons.map((lesson) => {
              const completed = progress.completedLessonIds.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                        completed
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {completed ? <CheckCircle2 className="h-4 w-4" /> : `0${lesson.order}`}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-sm font-bold text-slate-900">
                          {lesson.title}
                        </h3>
                        {lesson.comingSoon && (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-700">
                            <Sparkles className="h-2.5 w-2.5" />
                            Coming Soon
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {lesson.subtitle}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-500">
                        <span>{lesson.sourceFile}</span>
                        <span>·</span>
                        <span>{lesson.difficulty}</span>
                        <span>·</span>
                        <span>~{lesson.estimatedMinutes} min</span>
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/modules/${module.id}/learn/${lesson.id}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400 hover:text-blue-600"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>{completed ? 'Review' : 'Open'}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
