import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export interface WarpOrigin {
  xPct: number;
  yPct: number;
}

interface WarpTransitionContextValue {
  isWarping: boolean;
  startWarpTransition: (origin: WarpOrigin, onNavigate: () => void) => void;
}

const WarpTransitionContext = createContext<WarpTransitionContextValue | undefined>(undefined);

export function WarpTransitionProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'idle' | 'portal' | 'settling'>('idle');
  const [origin, setOrigin] = useState<WarpOrigin>({ xPct: 50, yPct: 42 });
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const startWarpTransition = useCallback(
    (nextOrigin: WarpOrigin, onNavigate: () => void) => {
      if (phase !== 'idle') return;

      const reduced =
        Boolean(prefersReducedMotion) ||
        (typeof window !== 'undefined' &&
          window.matchMedia('(prefers-reduced-motion: reduce)').matches);

      if (reduced) {
        onNavigate();
        return;
      }

      clearTimers();
      setOrigin(nextOrigin);
      setPhase('portal');

      // Snappy ~190ms glowing portal zoom/fade right into the target view
      const navTimer = window.setTimeout(() => {
        onNavigate();
        setPhase('settling');
      }, 190);

      const endTimer = window.setTimeout(() => {
        setPhase('idle');
      }, 330);

      timersRef.current.push(navTimer, endTimer);
    },
    [phase, prefersReducedMotion, clearTimers]
  );

  const originStyle = `${origin.xPct}% ${origin.yPct}%`;

  return (
    <WarpTransitionContext.Provider
      value={{
        isWarping: phase !== 'idle',
        startWarpTransition,
      }}
    >
      {children}

      <AnimatePresence>
        {phase !== 'idle' && (
          <motion.div
            key="snappy-portal-transition"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={phase === 'portal' ? { opacity: 1 } : { opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: phase === 'portal' ? 0.18 : 0.14, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed inset-0 z-[70] overflow-hidden bg-[#F8F9FA]/85"
          >
            {/* Subtle glowing cyan-blue portal ring expanding cleanly from origin */}
            <motion.div
              initial={{ scale: 0.65, opacity: 0.45 }}
              animate={phase === 'portal' ? { scale: 1.85, opacity: 1 } : { scale: 2.1, opacity: 0 }}
              transition={{ duration: phase === 'portal' ? 0.19 : 0.14, ease: [0.16, 1, 0.3, 1] }}
              style={{
                transformOrigin: originStyle,
                background: `radial-gradient(circle at ${originStyle}, rgba(255, 255, 255, 0.96) 0%, rgba(219, 234, 254, 0.85) 24%, rgba(138, 180, 248, 0.45) 52%, rgba(248, 249, 250, 0.98) 100%)`,
              }}
              className="absolute inset-0"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </WarpTransitionContext.Provider>
  );
}

export function useWarpTransition() {
  const ctx = useContext(WarpTransitionContext);
  if (!ctx) {
    throw new Error('useWarpTransition must be used inside WarpTransitionProvider');
  }
  return ctx;
}
