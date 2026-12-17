import { useRef } from 'react';
import { motion } from 'motion/react';
import { Gauge, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import { ExecutionStep } from '@/src/types/curriculum';

export type TimelineSpeed = 0.5 | 1 | 2;

const SPEED_OPTIONS: TimelineSpeed[] = [0.5, 1, 2];

interface ExecutionTimelineProps {
  steps: ExecutionStep[];
  activeStepIndex: number;
  isPlaying: boolean;
  speed?: TimelineSpeed;
  onChangeSpeed?: (speed: TimelineSpeed) => void;
  onSelectStep: (index: number) => void;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  onReplay: () => void;
}

export function ExecutionTimeline({
  steps,
  activeStepIndex,
  isPlaying,
  speed = 1,
  onChangeSpeed,
  onSelectStep,
  onTogglePlay,
  onPrev,
  onNext,
  onReplay,
}: ExecutionTimelineProps) {
  const scrubberRef = useRef<HTMLDivElement | null>(null);
  const currentStep = steps[activeStepIndex];
  const progressRatio = steps.length > 0 ? (activeStepIndex + 1) / steps.length : 1;

  const handleScrub = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrubberRef.current || steps.length <= 1) return;
    const rect = scrubberRef.current.getBoundingClientRect();
    const clickX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
    const ratio = rect.width > 0 ? clickX / rect.width : 0;
    const targetIdx = Math.min(steps.length - 1, Math.max(0, Math.round(ratio * (steps.length - 1))));
    onSelectStep(targetIdx);
  };

  return (
    <div className="relative border-t border-slate-200 bg-white/90 px-4 py-3 backdrop-blur-md">
      {/* Clickable Top Progress Scrubber */}
      <div
        ref={scrubberRef}
        onClick={handleScrub}
        role="slider"
        aria-label="Timeline step scrubber"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={activeStepIndex + 1}
        tabIndex={0}
        className="group absolute inset-x-0 -top-1.5 h-3 cursor-pointer"
        title="Click anywhere on the bar to jump to a step"
      >
        <div className="mt-1.5 h-[3px] w-full overflow-hidden bg-slate-200 transition-all group-hover:h-[5px]">
          <motion.div
            className="gemini-gradient-bg h-full origin-left"
            initial={false}
            animate={{ scaleX: progressRatio }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Tactile Transport Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onPrev}
            disabled={activeStepIndex <= 0}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Previous step"
            title="Previous step (Left arrow)"
          >
            <SkipBack className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Prev</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onTogglePlay}
            className="gemini-gradient-bg gemini-shimmer-btn flex h-8 items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold text-white shadow-xs"
            title="Play or Pause (Space)"
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onNext}
            disabled={activeStepIndex >= steps.length - 1}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-slate-50 disabled:opacity-40"
            aria-label="Next step"
            title="Next step (Right arrow)"
          >
            <span className="hidden sm:inline">Next</span>
            <SkipForward className="h-3.5 w-3.5" />
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={onReplay}
            className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            title="Restart from Step 1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restart</span>
          </motion.button>

          {onChangeSpeed && (
            <div className="ml-1 flex items-center gap-0.5 rounded-lg border border-slate-200 bg-slate-100/90 p-0.5">
              <Gauge className="mx-1 h-3 w-3 text-blue-600" aria-hidden="true" />
              {SPEED_OPTIONS.map((opt) => {
                const active = speed === opt;
                return (
                  <motion.button
                    key={opt}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => onChangeSpeed(opt)}
                    className={`relative rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold transition-colors ${
                      active ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="workspace-timeline-speed-pill"
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className="gemini-gradient-bg absolute inset-0 rounded-md"
                      />
                    )}
                    <span className="relative z-10">{opt}x</span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>

        {/* Step Scrubber */}
        <div className="flex flex-1 items-center gap-2 overflow-x-auto py-0.5 lg:justify-center">
          {steps.map((step, idx) => {
            const active = idx === activeStepIndex;
            const visited = idx < activeStepIndex;
            return (
              <motion.button
                key={step.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectStep(idx)}
                className={`relative flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                  active
                    ? 'border-blue-400 bg-blue-50 font-semibold text-blue-700 shadow-xs'
                    : visited
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                }`}
              >
                <span className="font-mono text-[11px] tabular-nums">{idx + 1}</span>
                <span className="max-w-[160px] truncate">{step.title}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Step Counter */}
        <div className="hidden shrink-0 items-center gap-2 text-xs text-slate-600 xl:flex">
          <span className="font-mono tabular-nums">
            Step {activeStepIndex + 1} of {steps.length}
          </span>
          {currentStep && (
            <span className="max-w-[180px] truncate font-medium text-slate-900">
              · {currentStep.title}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
