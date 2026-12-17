import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, BookOpen, Play, X } from 'lucide-react';
import { MODULES } from '@/src/data/modules';
import { useLearning } from '@/src/context/LearningContext';
import { useWarpTransition } from '@/src/context/WarpTransitionContext';
import { CosmicWarpStarfield } from '@/src/components/CosmicWarpStarfield';

interface PlanetSpec {
  moduleNumber: number;
  orbitSize: number;
  planetSize: number;
  durationSec: number;
  startDeg: number;
  direction: 'cw' | 'ccw';
  gradient: string;
  glow: string;
  hasRing?: boolean;
}

const LEARNING_PLANETS: PlanetSpec[] = [
  {
    moduleNumber: 0,
    orbitSize: 128,
    planetSize: 13,
    durationSec: 18,
    startDeg: 30,
    direction: 'cw',
    gradient: 'radial-gradient(circle at 32% 30%, #A5F3FC 0%, #06B6D4 55%, #0284C7 100%)',
    glow: '0 4px 12px rgba(6, 182, 212, 0.35)',
  },
  {
    moduleNumber: 1,
    orbitSize: 172,
    planetSize: 14,
    durationSec: 23,
    startDeg: 110,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #BAE6FD 0%, #38BDF8 55%, #1A73E8 100%)',
    glow: '0 4px 12px rgba(26, 115, 232, 0.32)',
  },
  {
    moduleNumber: 2,
    orbitSize: 172,
    planetSize: 14,
    durationSec: 23,
    startDeg: 290,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #BFDBFE 0%, #3B82F6 55%, #1D4ED8 100%)',
    glow: '0 4px 12px rgba(37, 99, 235, 0.32)',
  },
  {
    moduleNumber: 3,
    orbitSize: 218,
    planetSize: 15,
    durationSec: 29,
    startDeg: 45,
    direction: 'cw',
    gradient: 'radial-gradient(circle at 32% 30%, #99F6E4 0%, #14B8A6 55%, #0F766E 100%)',
    glow: '0 4px 12px rgba(20, 184, 166, 0.34)',
  },
  {
    moduleNumber: 4,
    orbitSize: 218,
    planetSize: 15,
    durationSec: 29,
    startDeg: 225,
    direction: 'cw',
    gradient: 'radial-gradient(circle at 32% 30%, #A7F3D0 0%, #10B981 55%, #047857 100%)',
    glow: '0 4px 12px rgba(16, 185, 129, 0.32)',
  },
  {
    moduleNumber: 5,
    orbitSize: 264,
    planetSize: 16,
    durationSec: 35,
    startDeg: 150,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #C7D2FE 0%, #6366F1 55%, #4338CA 100%)',
    glow: '0 4px 14px rgba(99, 102, 241, 0.34)',
  },
  {
    moduleNumber: 6,
    orbitSize: 264,
    planetSize: 17,
    durationSec: 35,
    startDeg: 330,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #DDD6FE 0%, #8B5CF6 55%, #6D28D9 100%)',
    glow: '0 4px 14px rgba(139, 92, 246, 0.36)',
    hasRing: true,
  },
  {
    moduleNumber: 7,
    orbitSize: 310,
    planetSize: 15,
    durationSec: 41,
    startDeg: 70,
    direction: 'cw',
    gradient: 'radial-gradient(circle at 32% 30%, #F5D0FE 0%, #A855F7 55%, #7E22CE 100%)',
    glow: '0 4px 14px rgba(168, 85, 247, 0.34)',
  },
  {
    moduleNumber: 8,
    orbitSize: 310,
    planetSize: 14,
    durationSec: 41,
    startDeg: 250,
    direction: 'cw',
    gradient: 'radial-gradient(circle at 32% 30%, #FDE68A 0%, #F59E0B 55%, #B45309 100%)',
    glow: '0 4px 12px rgba(245, 158, 11, 0.34)',
  },
  {
    moduleNumber: 9,
    orbitSize: 356,
    planetSize: 15,
    durationSec: 48,
    startDeg: 15,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #BAE6FD 0%, #4285F4 52%, #1A73E8 100%)',
    glow: '0 4px 14px rgba(66, 133, 244, 0.36)',
  },
  {
    moduleNumber: 10,
    orbitSize: 356,
    planetSize: 16,
    durationSec: 48,
    startDeg: 195,
    direction: 'ccw',
    gradient: 'radial-gradient(circle at 32% 30%, #E0E7FF 0%, #6366F1 52%, #4F46E5 100%)',
    glow: '0 4px 14px rgba(99, 102, 241, 0.38)',
    hasRing: true,
  },
];

interface ConstellationTip {
  id: string;
  xPct: number;
  yPct: number;
  label: string;
  kind: string;
  text: string;
}

const CONSTELLATION_TIPS: ConstellationTip[] = [
  {
    id: 'tip-fstring',
    xPct: 81,
    yPct: 16,
    label: 'Easy f-Strings',
    kind: 'Python Tip',
    text: 'Put an f before quotes like f"CPU: {cpu}%" to drop values straight into text cleanly.',
  },
  {
    id: 'tip-enum',
    xPct: 89,
    yPct: 13,
    label: 'Count as You Loop',
    kind: 'Shortcut',
    text: 'Use enumerate(servers, 1) to get both the row number and the item inside a single for loop.',
  },
  {
    id: 'tip-get',
    xPct: 93,
    yPct: 23,
    label: 'Safe Dict Lookup',
    kind: 'Python Tip',
    text: 'Call info.get("cpu", 0) instead of info["cpu"] so missing keys return a default instead of crashing.',
  },
  {
    id: 'tip-name',
    xPct: 86,
    yPct: 31,
    label: 'Why "Python"?',
    kind: 'Fun Fact',
    text: 'Creator Guido van Rossum named Python after the comedy troupe Monty Python—not the snake!',
  },
  {
    id: 'tip-tab',
    xPct: 79,
    yPct: 27,
    label: '4 Spaces Rule',
    kind: 'Habit',
    text: 'Python uses indentation (4 spaces) instead of curly braces to group code blocks cleanly.',
  },
];

export function WelcomePage() {
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const { progress } = useLearning();
  const { isWarping, startWarpTransition } = useWarpTransition();
  const [localWarping, setLocalWarping] = useState(false);

  const stageRef = useRef<HTMLElement | null>(null);
  const emblemRef = useRef<HTMLDivElement | null>(null);
  const orbitStageRef = useRef<HTMLDivElement | null>(null);
  const cursorGlowRef = useRef<HTMLDivElement | null>(null);
  const parallaxLayerRef = useRef<HTMLDivElement | null>(null);
  const pointerRafRef = useRef<number | null>(null);
  const pointerPosRef = useRef({ clientX: 0, clientY: 0, active: false });

  const [hoveredPlanet, setHoveredPlanet] = useState<{
    moduleNumber: number;
    title: string;
    tagline: string;
    x: number;
    y: number;
  } | null>(null);
  const [activeTipId, setActiveTipId] = useState<string | null>(null);

  const activeTip = useMemo(
    () => CONSTELLATION_TIPS.find((t) => t.id === activeTipId) || null,
    [activeTipId]
  );

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveTipId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (pointerRafRef.current !== null) {
        window.cancelAnimationFrame(pointerRafRef.current);
      }
    };
  }, []);

  const startTarget = useMemo(() => {
    if (progress.lastVisited) {
      const mod = MODULES.find((m) => m.id === progress.lastVisited?.moduleId);
      const lesson = mod?.lessons.find((l) => l.id === progress.lastVisited?.lessonId);
      if (mod && lesson) {
        return {
          path: `/modules/${mod.id}/learn/${lesson.id}`,
          label: lesson.title,
          isResume: true,
        };
      }
    }
    const firstMod = MODULES[0];
    const firstLesson = firstMod.lessons[0];
    return {
      path: `/modules/${firstMod.id}/learn/${firstLesson.id}`,
      label: firstLesson.title,
      isResume: false,
    };
  }, [progress.lastVisited]);

  const computeViewportOrigin = () => {
    const emblemEl = emblemRef.current;
    if (!emblemEl) return { xPct: 50, yPct: 42 };
    const rect = emblemEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return {
      xPct: Math.max(10, Math.min(90, (cx / Math.max(1, window.innerWidth)) * 100)),
      yPct: Math.max(10, Math.min(90, (cy / Math.max(1, window.innerHeight)) * 100)),
    };
  };

  const handlePortalNavigation = (targetPath: string) => {
    if (localWarping || isWarping) return;

    const reduced =
      Boolean(prefersReducedMotion) ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    if (reduced) {
      navigate(targetPath);
      return;
    }

    const origin = computeViewportOrigin();
    setLocalWarping(true);
    startWarpTransition(origin, () => {
      navigate(targetPath);
    });
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || e.pointerType === 'touch') return;
    pointerPosRef.current = { clientX: e.clientX, clientY: e.clientY, active: true };

    if (pointerRafRef.current !== null) return;
    pointerRafRef.current = window.requestAnimationFrame(() => {
      pointerRafRef.current = null;
      const stageEl = stageRef.current;
      if (!stageEl || !pointerPosRef.current.active) return;

      const rect = stageEl.getBoundingClientRect();
      const relX = pointerPosRef.current.clientX - rect.left;
      const relY = pointerPosRef.current.clientY - rect.top;

      if (cursorGlowRef.current) {
        cursorGlowRef.current.style.opacity = '1';
        cursorGlowRef.current.style.transform = `translate3d(${relX - 210}px, ${relY - 210}px, 0)`;
      }

      if (parallaxLayerRef.current) {
        const normX = (relX / Math.max(1, rect.width) - 0.5) * -18;
        const normY = (relY / Math.max(1, rect.height) - 0.5) * -14;
        parallaxLayerRef.current.style.transform = `translate3d(${normX.toFixed(1)}px, ${normY.toFixed(1)}px, 0) scale(1.04)`;
      }
    });
  };

  const handleStagePointerLeave = () => {
    pointerPosRef.current.active = false;
    if (cursorGlowRef.current) {
      cursorGlowRef.current.style.opacity = '0';
    }
    if (parallaxLayerRef.current) {
      parallaxLayerRef.current.style.transform = 'translate3d(0px, 0px, 0) scale(1.04)';
    }
  };

  const handlePlanetHover = (
    el: HTMLButtonElement,
    modNumber: number,
    title: string,
    tagline: string
  ) => {
    const stageEl = orbitStageRef.current;
    if (!stageEl) return;
    const stageRect = stageEl.getBoundingClientRect();
    const btnRect = el.getBoundingClientRect();
    setHoveredPlanet({
      moduleNumber: modNumber,
      title,
      tagline,
      x: btnRect.left - stageRect.left + btnRect.width / 2,
      y: btnRect.top - stageRect.top,
    });
  };

  const activeWarp = localWarping || isWarping;

  return (
    <section
      ref={stageRef}
      onPointerMove={handleStagePointerMove}
      onPointerLeave={handleStagePointerLeave}
      aria-label="Cosmic Galaxy Welcome to Python World"
      className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center overflow-hidden bg-[#F8FAFC] px-4 py-8 text-[#0F172A] sm:px-6"
    >
      {/* Light Cosmic-Gemini Airy Backdrop (#FFFFFF / #F8FAFC with #DBEAFE, #E0E7FF, #EDE9FE glows) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 18% 22%, rgba(219, 234, 254, 0.9) 0%, transparent 46%), radial-gradient(circle at 50% 46%, rgba(224, 231, 255, 0.75) 0%, transparent 56%), radial-gradient(circle at 82% 76%, rgba(237, 233, 254, 0.9) 0%, transparent 48%), linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)',
        }}
      />

      {/* Subtle Cursor-Reactive Soft Radial Glow (Welcome Page Only) */}
      {!prefersReducedMotion && (
        <div
          ref={cursorGlowRef}
          aria-hidden="true"
          style={{
            opacity: 0,
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.14) 0%, rgba(139, 92, 246, 0.09) 44%, transparent 72%)',
            transition: 'opacity 0.35s ease',
          }}
          className="pointer-events-none absolute left-0 top-0 h-[420px] w-[420px] rounded-full blur-2xl will-change-transform"
        />
      )}

      {/* GPU-Accelerated Mouse Parallax Starfield Layer */}
      <div
        ref={parallaxLayerRef}
        aria-hidden="true"
        style={{
          transform: 'translate3d(0px, 0px, 0) scale(1.04)',
          transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        className="pointer-events-none absolute inset-0 will-change-transform"
      >
        <CosmicWarpStarfield warping={activeWarp} originXPct={50} originYPct={42} theme="light" />
      </div>

      {/* Mini Constellation (5 Clickable Tip Stars in Upper-Right Sky on md+ screens) */}
      <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
        <svg
          className="h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline
            fill="none"
            stroke="rgba(79, 70, 229, 0.26)"
            strokeWidth="0.16"
            strokeDasharray="0.6 0.6"
            points={CONSTELLATION_TIPS.map((t) => `${t.xPct},${t.yPct}`).join(' ')}
          />
        </svg>

        {CONSTELLATION_TIPS.map((tip) => {
          const isOpen = activeTipId === tip.id;
          return (
            <button
              key={tip.id}
              type="button"
              onClick={() => setActiveTipId((prev) => (prev === tip.id ? null : tip.id))}
              style={{ left: `${tip.xPct}%`, top: `${tip.yPct}%` }}
              className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 p-2.5 focus:outline-none"
              aria-label={`Python tip star: ${tip.label}`}
              title={tip.label}
            >
              <span
                className={`block h-2.5 w-2.5 rotate-45 transition-all duration-200 ${
                  isOpen
                    ? 'scale-150 bg-gradient-to-br from-[#1A73E8] to-[#6366F1] shadow-[0_0_16px_rgba(26,115,232,0.55)] ring-2 ring-indigo-200'
                    : 'bg-gradient-to-br from-[#3B82F6] to-[#7C3AED] shadow-[0_2px_8px_rgba(79,70,229,0.4)] ring-2 ring-white/90 group-hover:scale-125 group-hover:from-[#1A73E8] group-hover:to-[#4F46E5]'
                }`}
              />
            </button>
          );
        })}

        <AnimatePresence>
          {activeTip && (
            <motion.div
              key={activeTip.id}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              className="pointer-events-auto absolute right-6 top-[36%] z-30 w-64 rounded-xl border border-indigo-200/80 bg-white/95 p-3.5 text-left shadow-[0_14px_34px_rgba(15,23,42,0.12)] backdrop-blur-md"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#1A73E8]">
                    {activeTip.kind}
                  </div>
                  <div className="mt-0.5 font-display text-xs font-bold text-[#0F172A]">
                    {activeTip.label}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTipId(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  aria-label="Close Python tip"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{activeTip.text}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Cosmic Stage Content */}
      <div className="relative z-10 flex w-full max-w-5xl flex-col items-center text-center">
        {/* Hero Headline */}
        <motion.div
          animate={
            activeWarp && !prefersReducedMotion
              ? { opacity: 0, y: -6, scale: 0.98 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs font-semibold tracking-wider text-[#1A73E8]">
            Interactive Python Universe
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-extrabold tracking-tight text-[#0F172A] [text-wrap:balance] sm:text-5xl">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-[#1A73E8] via-[#4F46E5] to-[#7C3AED] bg-clip-text text-transparent">
              Python World
            </span>
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 [text-wrap:balance] sm:text-base">
            Click any orbiting planet to jump straight into a module, or start your guided journey below.
          </p>
        </motion.div>

        {/* Central Python Emblem & 11 Clickable Orbiting Learning Planets (Modules 0–10) */}
        <motion.div
          ref={orbitStageRef}
          animate={
            activeWarp && !prefersReducedMotion
              ? { scale: 1.07, opacity: 0 }
              : { scale: 1, opacity: 1 }
          }
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="relative my-3 flex h-[310px] w-[310px] items-center justify-center sm:my-4 sm:h-[380px] sm:w-[380px]"
        >
          {/* Ambient Core Halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-44 w-44 rounded-full opacity-90 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(219, 234, 254, 0.95) 0%, rgba(224, 231, 255, 0.8) 48%, rgba(237, 233, 254, 0.45) 70%, transparent 85%)',
            }}
          />

          {/* Concentric Orbit Rings + 11 Clickable Planets */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center scale-[0.8] sm:scale-100">
            {LEARNING_PLANETS.map((planet) => {
              const mod = MODULES.find((m) => m.number === planet.moduleNumber);
              if (!mod) return null;
              const isPaused = hoveredPlanet !== null;
              const isHovered = hoveredPlanet?.moduleNumber === mod.number;

              return (
                <div
                  key={mod.id}
                  style={{
                    width: `${planet.orbitSize}px`,
                    height: `${planet.orbitSize}px`,
                  }}
                  className="pointer-events-none absolute rounded-full border border-indigo-400/25"
                >
                  <div
                    className={`pointer-events-none relative h-full w-full ${
                      planet.direction === 'cw' ? 'orbit-rotator-cw' : 'orbit-rotator-ccw'
                    }`}
                    style={
                      {
                        '--orbit-start': `${planet.startDeg}deg`,
                        '--orbit-duration': `${planet.durationSec}s`,
                        animationPlayState: isPaused || prefersReducedMotion ? 'paused' : 'running',
                        transform: prefersReducedMotion ? `rotate(${planet.startDeg}deg)` : undefined,
                      } as CSSProperties
                    }
                  >
                    <button
                      type="button"
                      onClick={() => handlePortalNavigation(`/modules/${mod.id}`)}
                      onMouseEnter={(e) =>
                        handlePlanetHover(e.currentTarget, mod.number, mod.title, mod.tagline)
                      }
                      onMouseLeave={() =>
                        setHoveredPlanet((prev) =>
                          prev?.moduleNumber === mod.number ? null : prev
                        )
                      }
                      onFocus={(e) =>
                        handlePlanetHover(e.currentTarget, mod.number, mod.title, mod.tagline)
                      }
                      onBlur={() =>
                        setHoveredPlanet((prev) =>
                          prev?.moduleNumber === mod.number ? null : prev
                        )
                      }
                      style={{
                        top: `-${planet.planetSize / 2 + 10}px`,
                        left: '50%',
                        transform: 'translateX(-50%)',
                      }}
                      className="pointer-events-auto group absolute flex items-center justify-center rounded-full p-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                      aria-label={`Open Module ${mod.number}: ${mod.title}`}
                    >
                      <span
                        style={{
                          width: `${planet.planetSize}px`,
                          height: `${planet.planetSize}px`,
                          background: planet.gradient,
                          boxShadow: isHovered
                            ? '0 0 0 3px rgba(255, 255, 255, 0.95), 0 6px 18px rgba(26, 115, 232, 0.48)'
                            : planet.glow,
                        }}
                        className={`relative block rounded-full ring-1 ring-white/80 transition-transform duration-150 ${
                          isHovered ? 'scale-135' : 'group-hover:scale-125'
                        }`}
                      >
                        {planet.hasRing && (
                          <span className="pointer-events-none absolute left-1/2 top-1/2 h-[7px] w-[28px] -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-full border border-indigo-400/75" />
                        )}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Central Python Emblem */}
          <div
            ref={emblemRef}
            className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full border border-indigo-200/90 bg-white/95 shadow-[0_12px_36px_rgba(37,99,235,0.18)] backdrop-blur-md sm:h-24 sm:w-24"
          >
            <svg className="h-11 w-11 sm:h-12 sm:w-12" viewBox="0 0 64 64" aria-hidden="true">
              <defs>
                <linearGradient id="pyEmblemTop" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#1A73E8" />
                </linearGradient>
                <linearGradient id="pyEmblemBottom" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366F1" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
              <path
                fill="url(#pyEmblemTop)"
                d="M31.8 8C20 8 20.5 14 20.5 14v7H33v3H16c-5.5 0-8 4.5-8 10.5S10.5 44 16 44h4v-6c0-5 4-9 9.5-9H41c4 0 6.5-3 6.5-7v-8c0-4.5-6.5-6-15.7-6Zm-5.3 4.5a2.3 2.3 0 1 1 0 4.6 2.3 2.3 0 0 1 0-4.6Z"
              />
              <path
                fill="url(#pyEmblemBottom)"
                d="M32.2 56C44 56 43.5 50 43.5 50v-7H31v-3h17c5.5 0 8-4.5 8-10.5S53.5 20 48 20h-4v6c0 5-4 9-9.5 9H23c-4 0-6.5 3-6.5 7v8c0 4.5 6.5 6 15.7 6Zm5.3-4.5a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6Z"
              />
            </svg>
          </div>

          {/* Floating Upright Planet Tooltip */}
          <AnimatePresence>
            {hoveredPlanet && (
              <motion.div
                key={hoveredPlanet.moduleNumber}
                initial={{ opacity: 0, y: 4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 2, scale: 0.96 }}
                transition={{ duration: 0.12 }}
                style={{
                  left: `${hoveredPlanet.x}px`,
                  top: `${hoveredPlanet.y - 10}px`,
                  transform: 'translate(-50%, -100%)',
                }}
                className="pointer-events-none absolute z-40 w-60 rounded-xl border border-[#E2E8F0] bg-white/95 px-3 py-2.5 text-left shadow-[0_14px_34px_rgba(15,23,42,0.12)] backdrop-blur-md"
              >
                <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A73E8]">
                  Module {String(hoveredPlanet.moduleNumber).padStart(2, '0')} · Click to Open
                </div>
                <div className="mt-0.5 font-display text-xs font-bold text-[#0F172A]">
                  {hoveredPlanet.title}
                </div>
                <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-600">
                  {hoveredPlanet.tagline}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Action Buttons + Quiet Metadata & Made by IT Ops Credit */}
        <motion.div
          animate={
            activeWarp && !prefersReducedMotion
              ? { opacity: 0, y: 6, scale: 0.98 }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="flex w-full flex-col items-center gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-center gap-3">
            <motion.button
              type="button"
              disabled={activeWarp}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              onClick={() => handlePortalNavigation(startTarget.path)}
              className="gemini-continuous-shimmer inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#1A73E8] via-[#3B82F6] to-[#6366F1] px-6 py-2.5 text-sm font-semibold text-white shadow-[0_8px_22px_rgba(26,115,232,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-wait"
            >
              <Play className="relative z-10 h-4 w-4" />
              <span className="relative z-10">Start Learning</span>
            </motion.button>

            <motion.button
              type="button"
              disabled={activeWarp}
              whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 360, damping: 24 }}
              onClick={() => handlePortalNavigation('/modules')}
              className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl border border-[#CBD5E1] bg-white/90 px-6 py-2.5 text-sm font-semibold text-[#0F172A] shadow-xs backdrop-blur-md transition-colors hover:border-[#1A73E8]/50 hover:bg-[#EFF6FF]/70 hover:text-[#1A73E8] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6366F1] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-wait"
            >
              <BookOpen className="h-4 w-4 text-[#1A73E8]" />
              <span>Explore Modules</span>
              <ArrowRight className="h-4 w-4 text-[#6366F1]" />
            </motion.button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-slate-600">
            <span>{MODULES.length} Interactive Planets</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>{startTarget.isResume ? `Continue: ${startTarget.label}` : 'Start: How Python Runs'}</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="font-semibold text-[#1E293B]">Made by IT Ops</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
