import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface CosmicWarpStarfieldProps {
  warping: boolean;
  originXPct: number;
  originYPct: number;
  theme?: 'light' | 'dark';
}

interface StarParticle {
  angle: number;
  radiusNorm: number;
  baseSize: number;
  speedNorm: number;
  twinklePhase: number;
  color: string;
}

const LIGHT_STAR_COLORS = ['#60A5FA', '#818CF8', '#A78BFA', '#38BDF8', '#93C5FD'];
const DARK_STAR_COLORS = ['#FFFFFF', '#E0F2FE', '#67E8F9', '#C7D2FE', '#DDD6FE'];

export function CosmicWarpStarfield({
  warping,
  originXPct,
  originYPct,
  theme = 'light',
}: CosmicWarpStarfieldProps) {
  const prefersReducedMotion = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const warpingRef = useRef(warping);
  const originRef = useRef({ xPct: originXPct, yPct: originYPct });

  useEffect(() => {
    originRef.current = { xPct: originXPct, yPct: originYPct };
  }, [originXPct, originYPct]);

  useEffect(() => {
    warpingRef.current = warping;
  }, [warping]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;

    const palette = theme === 'light' ? LIGHT_STAR_COLORS : DARK_STAR_COLORS;

    const stars: StarParticle[] = Array.from({ length: 130 }, (_, i) => ({
      angle: ((i * 137.508) % 360) * (Math.PI / 180) + (Math.random() - 0.5) * 0.25,
      radiusNorm: 0.08 + Math.sqrt(Math.random()) * 0.96,
      baseSize: (theme === 'light' ? 1.0 : 0.75) + Math.random() * 1.45,
      speedNorm: 0.45 + Math.random() * 0.9,
      twinklePhase: Math.random() * Math.PI * 2,
      color: palette[i % palette.length],
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = (originRef.current.xPct / 100) * width;
      const cy = (originRef.current.yPct / 100) * height;
      const maxRadius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));

      for (const s of stars) {
        const r = s.radiusNorm * maxRadius;
        const x = cx + Math.cos(s.angle) * r;
        const y = cy + Math.sin(s.angle) * r;
        ctx.globalAlpha = theme === 'light' ? 0.5 : 0.55;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x, y, s.baseSize, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    if (prefersReducedMotion) {
      drawStaticFrame();
      return () => {
        window.removeEventListener('resize', resize);
      };
    }

    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);
      const cx = (originRef.current.xPct / 100) * width;
      const cy = (originRef.current.yPct / 100) * height;
      const maxRadius = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy)) * 1.1;

      const isExiting = warpingRef.current;

      for (const s of stars) {
        s.radiusNorm += dt * (isExiting ? 0.55 : 0.008) * s.speedNorm;
        if (s.radiusNorm > 1.1) {
          s.radiusNorm = 0.06;
        }

        const r = s.radiusNorm * maxRadius;
        const x = cx + Math.cos(s.angle) * r;
        const y = cy + Math.sin(s.angle) * r;
        const twinkle =
          theme === 'light'
            ? 0.38 + 0.42 * Math.sin(now * 0.002 + s.twinklePhase)
            : 0.45 + 0.45 * Math.sin(now * 0.002 + s.twinklePhase);

        ctx.globalAlpha = isExiting ? twinkle * 0.6 : twinkle;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(x, y, s.baseSize, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [prefersReducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
