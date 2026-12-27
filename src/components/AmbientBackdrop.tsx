import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/stopwatch';

interface AmbientBackdropProps {
  theme: ThemeMode;
  particlesEnabled: boolean;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  drift: number;
  phase: number;
}

export function AmbientBackdrop({ theme, particlesEnabled }: AmbientBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !particlesEnabled) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let stars: Star[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = Math.min(85, Math.max(32, Math.floor((width * height) / 20000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.5,
        alpha: 0.18 + Math.random() * 0.55,
        speed: 0.04 + Math.random() * 0.12,
        drift: (Math.random() - 0.5) * 0.08,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        if (!prefersReduced) {
          s.y -= s.speed;
          s.x += s.drift;
          if (s.y < -4) {
            s.y = height + 4;
            s.x = Math.random() * width;
          }
          if (s.x < -4) s.x = width + 4;
          if (s.x > width + 4) s.x = -4;
        }
        const twinkle = prefersReduced ? 1 : 0.7 + 0.3 * Math.sin(t * 0.0018 + s.phase);
        const a = s.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = isDark
          ? `rgba(186, 230, 253, ${a.toFixed(3)})`
          : `rgba(2, 132, 199, ${(a * 0.42).toFixed(3)})`;
        ctx.fill();
      }
      if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    resize();
    drawFrame(0);
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isDark, particlesEnabled]);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Base atmospheric gradient */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 85% 58% at 50% 18%, #0d2b5c 0%, #06132b 42%, #020612 78%, #010309 100%)'
            : 'radial-gradient(ellipse 90% 62% at 50% 12%, #dbeafe 0%, #e7f0fa 42%, #f1f5fb 78%, #e6edf6 100%)',
        }}
      />

      {/* Planetary curved horizon glow behind the central stopwatch */}
      <svg
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMin slice"
        className="absolute inset-0 h-full w-full"
      >
        <defs>
          <radialGradient id="horizonCore" cx="50%" cy="22%" r="45%">
            <stop offset="0%" stopColor={isDark ? '#38bdf8' : '#0ea5e9'} stopOpacity={isDark ? '0.45' : '0.18'} />
            <stop offset="45%" stopColor={isDark ? '#0284c7' : '#38bdf8'} stopOpacity={isDark ? '0.18' : '0.07'} />
            <stop offset="100%" stopColor="#020617" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="planetRim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0" />
            <stop offset="28%" stopColor={isDark ? '#38bdf8' : '#0284c7'} stopOpacity={isDark ? '0.55' : '0.28'} />
            <stop offset="50%" stopColor={isDark ? '#e0f2fe' : '#38bdf8'} stopOpacity={isDark ? '0.92' : '0.48'} />
            <stop offset="72%" stopColor={isDark ? '#38bdf8' : '#0284c7'} stopOpacity={isDark ? '0.55' : '0.28'} />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="planetBody" cx="50%" cy="0%" r="70%">
            <stop offset="0%" stopColor={isDark ? '#0c2c56' : '#cfe6fc'} stopOpacity={isDark ? '0.88' : '0.45'} />
            <stop offset="40%" stopColor={isDark ? '#040d20' : '#e4eef9'} stopOpacity={isDark ? '0.95' : '0.25'} />
            <stop offset="100%" stopColor={isDark ? '#020611' : '#f1f5f9'} stopOpacity="0" />
          </radialGradient>
          <filter id="horizonBlur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="14" />
          </filter>
        </defs>

        {/* Atmospheric halo */}
        <ellipse cx="800" cy="210" rx="680" ry="260" fill="url(#horizonCore)" />

        {/* Subtle glowing planet limb */}
        <path
          d="M 90 365 Q 800 50 1510 365 L 1600 900 L 0 900 Z"
          fill="url(#planetBody)"
        />
        <path
          d="M 110 360 Q 800 50 1490 360"
          fill="none"
          stroke="url(#planetRim)"
          strokeWidth="12"
          filter="url(#horizonBlur)"
          opacity={isDark ? '0.85' : '0.55'}
        />
        <path
          d="M 130 355 Q 800 52 1470 355"
          fill="none"
          stroke="url(#planetRim)"
          strokeWidth="2.5"
        />

        {/* Delicate orbital reticle lines */}
        <ellipse
          cx="800"
          cy="480"
          rx="520"
          ry="420"
          fill="none"
          stroke={isDark ? 'rgba(56,189,248,0.06)' : 'rgba(2,132,199,0.07)'}
          strokeWidth="1"
          strokeDasharray="6 14"
        />
      </svg>

      {/* Subtle corner vignettes for dark mode depth */}
      {isDark && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 95% 90% at 50% 48%, transparent 50%, rgba(1, 3, 10, 0.78) 100%)',
          }}
        />
      )}

      {/* Drifting ambient particles */}
      {particlesEnabled && (
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full opacity-90" />
      )}
    </div>
  );
}
