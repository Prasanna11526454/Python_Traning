import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

interface LeftSpineBookIntroProps {
  onComplete: () => void;
}

export function LeftSpineBookIntro({ onComplete }: LeftSpineBookIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const completedRef = useRef(false);

  const triggerExit = () => {
    if (completedRef.current) return;
    setExiting(true);
    window.setTimeout(() => {
      if (completedRef.current) return;
      completedRef.current = true;
      onComplete();
    }, prefersReducedMotion ? 80 : 220);
  };

  useEffect(() => {
    const holdMs = prefersReducedMotion ? 350 : 1200;
    const timer = window.setTimeout(triggerExit, holdMs);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1, scale: exiting && !prefersReducedMotion ? 0.985 : 1 }}
      transition={{ duration: prefersReducedMotion ? 0.08 : 0.22, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#F8FAFC] px-6"
      style={{
        background:
          'radial-gradient(circle at 24% 22%, rgba(219, 234, 254, 0.9), transparent 50%), radial-gradient(circle at 78% 72%, rgba(243, 232, 255, 0.85), transparent 52%), radial-gradient(circle at 60% 20%, rgba(224, 231, 255, 0.7), transparent 45%), #F8FAFC',
      }}
      aria-label="Welcome to Python World"
    >
      {/* Skip Action */}
      <button
        type="button"
        onClick={triggerExit}
        className="absolute right-6 top-6 flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur transition-colors hover:border-blue-500 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <span>Skip</span>
        <ArrowRight className="h-3.5 w-3.5" />
      </button>

      {/* Snappy Center Reveal */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="flex max-w-xl flex-col items-center text-center"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.26, ease: 'easeOut' }}
          className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-slate-200/90 bg-white/90 shadow-[0_12px_32px_rgba(37,99,235,0.12)] backdrop-blur"
        >
          <svg className="h-10 w-10" viewBox="0 0 64 64" aria-hidden="true">
            <path
              fill="#2563EB"
              d="M31.8 8C20 8 20.5 14 20.5 14v7H33v3H16c-5.5 0-8 4.5-8 10.5S10.5 44 16 44h4v-6c0-5 4-9 9.5-9H41c4 0 6.5-3 6.5-7v-8c0-4.5-6.5-6-15.7-6Zm-5.3 4.5a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z"
            />
            <path
              fill="#7C3AED"
              d="M32.2 56C44 56 43.5 50 43.5 50v-7H31v-3h17c5.5 0 8-4.5 8-10.5S53.5 20 48 20h-4v6c0 5-4 9-9.5 9H23c-4 0-6.5 3-6.5 7v8c0 4.5 6.5 6 15.7 6Zm5.3-4.5a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6Z"
            />
          </svg>
        </motion.div>

        <h1 className="gemini-gradient-text font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
          Welcome to Python World
        </h1>

        <p className="mt-3 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 sm:text-sm">
          Made by IT Ops
        </p>

        {/* Snappy 1.1s progress indicator */}
        <div className="mt-6 h-[3px] w-48 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
          <motion.div
            className="gemini-gradient-bg h-full w-full origin-left rounded-full"
            initial={{ scaleX: prefersReducedMotion ? 1 : 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: prefersReducedMotion ? 0 : 1.05, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
