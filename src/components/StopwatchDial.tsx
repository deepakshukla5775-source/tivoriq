import { forwardRef, useImperativeHandle, useMemo, useRef, useState } from 'react';
import type { DialMode, PrecisionMode, ThemeMode } from '../types/stopwatch';
import { splitTimeParts } from '../utils/time';

export interface StopwatchDialHandle {
  updateElapsed: (ms: number) => void;
}

interface StopwatchDialProps {
  mode: DialMode;
  theme: ThemeMode;
  precision: PrecisionMode;
  isRunning: boolean;
  onTopPusherClick: () => void;
  onSidePusherClick: () => void;
  onResetPusherClick: () => void;
}

export const StopwatchDial = forwardRef<StopwatchDialHandle, StopwatchDialProps>(
  function StopwatchDial(
    { mode, theme, precision, isRunning, onTopPusherClick, onSidePusherClick, onResetPusherClick },
    ref
  ) {
    const isDark = theme === 'dark';
    const [pressedPusher, setPressedPusher] = useState<'top' | 'left' | 'right' | null>(null);

    // Direct DOM refs updated inside requestAnimationFrame for zero-lag 60fps sweeps
    const secondHandRef = useRef<SVGGElement | null>(null);
    const minuteHandRef = useRef<SVGGElement | null>(null);
    const subMinHandRef = useRef<SVGGElement | null>(null);
    const subTenthHandRef = useRef<SVGGElement | null>(null);
    const progressArcRef = useRef<SVGCircleElement | null>(null);
    const hoursRef = useRef<HTMLSpanElement | null>(null);
    const minutesRef = useRef<HTMLSpanElement | null>(null);
    const secondsRef = useRef<HTMLSpanElement | null>(null);
    const fractionRef = useRef<HTMLSpanElement | null>(null);

    const circumference = 2 * Math.PI * 165;

    useImperativeHandle(
      ref,
      () => ({
        updateElapsed: (ms: number) => {
          const safeMs = Math.max(0, ms);
          const secAngle = ((safeMs % 60000) / 60000) * 360;
          const minAngle = ((safeMs % 3600000) / 3600000) * 360;
          const sub30MinAngle = ((safeMs % 1800000) / 1800000) * 360;
          const tenthAngle = ((safeMs % 1000) / 1000) * 360;

          if (secondHandRef.current) {
            secondHandRef.current.setAttribute('transform', `rotate(${secAngle.toFixed(2)} 250 278)`);
          }
          if (minuteHandRef.current) {
            minuteHandRef.current.setAttribute('transform', `rotate(${minAngle.toFixed(2)} 250 278)`);
          }
          if (subMinHandRef.current) {
            subMinHandRef.current.setAttribute('transform', `rotate(${sub30MinAngle.toFixed(2)} 188 292)`);
          }
          if (subTenthHandRef.current) {
            subTenthHandRef.current.setAttribute('transform', `rotate(${tenthAngle.toFixed(2)} 312 292)`);
          }
          if (progressArcRef.current) {
            const offset = circumference * (1 - (safeMs % 60000) / 60000);
            progressArcRef.current.setAttribute('stroke-dashoffset', offset.toFixed(2));
          }

          const parts = splitTimeParts(safeMs, precision);
          if (hoursRef.current && hoursRef.current.textContent !== parts.hours) {
            hoursRef.current.textContent = parts.hours;
          }
          if (minutesRef.current && minutesRef.current.textContent !== parts.minutes) {
            minutesRef.current.textContent = parts.minutes;
          }
          if (secondsRef.current && secondsRef.current.textContent !== parts.seconds) {
            secondsRef.current.textContent = parts.seconds;
          }
          if (fractionRef.current && fractionRef.current.textContent !== parts.fraction) {
            fractionRef.current.textContent = parts.fraction;
          }
        },
      }),
      [precision, circumference]
    );

    // Precompute dial ticks
    const mainTicks = useMemo(() => {
      return Array.from({ length: 120 }, (_, i) => {
        const angleDeg = i * 3;
        const rad = ((angleDeg - 90) * Math.PI) / 180;
        const isFiveSec = i % 10 === 0;
        const isOneSec = i % 2 === 0;
        const rOuter = 156;
        const rInner = isFiveSec ? 140 : isOneSec ? 146 : 150.5;
        return {
          i,
          x1: 250 + rOuter * Math.cos(rad),
          y1: 278 + rOuter * Math.sin(rad),
          x2: 250 + rInner * Math.cos(rad),
          y2: 278 + rInner * Math.sin(rad),
          isFiveSec,
          isOneSec,
        };
      });
    }, []);

    const numerals = useMemo(() => {
      return Array.from({ length: 12 }, (_, idx) => {
        const val = idx === 0 ? 60 : idx * 5;
        const rad = ((idx * 30 - 90) * Math.PI) / 180;
        const r = 123;
        return {
          val: String(val),
          x: 250 + r * Math.cos(rad),
          y: 278 + r * Math.sin(rad) + 1,
        };
      });
    }, []);

    const subTicks30 = useMemo(() => {
      return Array.from({ length: 30 }, (_, i) => {
        const rad = ((i * 12 - 90) * Math.PI) / 180;
        const major = i % 5 === 0;
        return {
          i,
          x1: 188 + 31 * Math.cos(rad),
          y1: 292 + 31 * Math.sin(rad),
          x2: 188 + (major ? 25.5 : 28) * Math.cos(rad),
          y2: 292 + (major ? 25.5 : 28) * Math.sin(rad),
          major,
        };
      });
    }, []);

    const subTicks10 = useMemo(() => {
      return Array.from({ length: 20 }, (_, i) => {
        const rad = ((i * 18 - 90) * Math.PI) / 180;
        const major = i % 2 === 0;
        return {
          i,
          x1: 312 + 31 * Math.cos(rad),
          y1: 292 + 31 * Math.sin(rad),
          x2: 312 + (major ? 25.5 : 28) * Math.cos(rad),
          y2: 292 + (major ? 25.5 : 28) * Math.sin(rad),
          major,
        };
      });
    }, []);

    const triggerPusher = (which: 'top' | 'left' | 'right', cb: () => void) => {
      setPressedPusher(which);
      cb();
      window.setTimeout(() => setPressedPusher((cur) => (cur === which ? null : cur)), 140);
    };

    const initialZeroFrac = precision === 'ms' ? '000' : '00';

    return (
      <div className="relative flex w-full flex-col items-center justify-center select-none">
        {/* Main stopwatch SVG vessel */}
        <div className="relative w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[465px] xl:max-w-[500px] aspect-[500/530]">
          {/* Pedestal glow ring underneath the stopwatch */}
          <div
            className="pointer-events-none absolute left-1/2 bottom-[0.5%] -translate-x-1/2 w-[78%] h-[16%] rounded-full transition-opacity duration-500"
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at center, rgba(14,165,233,0.48) 0%, rgba(0,119,255,0.22) 45%, transparent 74%)'
                : 'radial-gradient(ellipse at center, rgba(2,132,199,0.26) 0%, rgba(14,165,233,0.10) 48%, transparent 74%)',
              filter: 'blur(8px)',
              opacity: isRunning ? 1 : 0.78,
            }}
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 500 530"
            className="relative z-10 h-full w-full overflow-visible"
            role="img"
            aria-label={`TIVORIQ ${mode} stopwatch dial`}
          >
            <defs>
              {/* Brushed Chrome Metallic Bezel Gradients */}
              <linearGradient id="chromeOuter" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f8fbff" />
                <stop offset="14%" stopColor="#b8c9dc" />
                <stop offset="28%" stopColor="#1e2f47" />
                <stop offset="44%" stopColor="#e8f3ff" />
                <stop offset="56%" stopColor="#6c8099" />
                <stop offset="72%" stopColor="#0f1b2e" />
                <stop offset="86%" stopColor="#cddced" />
                <stop offset="100%" stopColor="#435872" />
              </linearGradient>

              <linearGradient id="chromeInner" x1="15%" y1="85%" x2="85%" y2="15%">
                <stop offset="0%" stopColor="#152338" />
                <stop offset="25%" stopColor="#b6c7dc" />
                <stop offset="48%" stopColor="#f7fbff" />
                <stop offset="68%" stopColor="#263852" />
                <stop offset="86%" stopColor="#dbeafe" />
                <stop offset="100%" stopColor="#162235" />
              </linearGradient>

              <linearGradient id="pusherMetal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#162234" />
                <stop offset="22%" stopColor="#c9d8e8" />
                <stop offset="42%" stopColor="#ffffff" />
                <stop offset="62%" stopColor="#4b617d" />
                <stop offset="84%" stopColor="#dce9f8" />
                <stop offset="100%" stopColor="#141e2e" />
              </linearGradient>

              {/* Dial face gradients */}
              <radialGradient id="dialFaceDark" cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#0f2547" />
                <stop offset="46%" stopColor="#071329" />
                <stop offset="82%" stopColor="#030a18" />
                <stop offset="100%" stopColor="#02050d" />
              </radialGradient>

              <radialGradient id="dialFaceLight" cx="50%" cy="38%" r="60%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="55%" stopColor="#f0f6fc" />
                <stop offset="88%" stopColor="#d9e6f4" />
                <stop offset="100%" stopColor="#c0d5ec" />
              </radialGradient>

              {/* Electric blue glow ring */}
              <linearGradient id="electricRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7dd3fc" />
                <stop offset="30%" stopColor="#0ea5e9" />
                <stop offset="60%" stopColor="#38bdf8" />
                <stop offset="85%" stopColor="#0284c7" />
                <stop offset="100%" stopColor="#bae6fd" />
              </linearGradient>

              <linearGradient id="sideArcGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="30%" stopColor="#0ea5e9" stopOpacity="0.9" />
                <stop offset="50%" stopColor="#bae6fd" stopOpacity="1" />
                <stop offset="70%" stopColor="#0ea5e9" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>

              {/* Glass dome reflection */}
              <linearGradient id="glassGlare" x1="25%" y1="0%" x2="75%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity={isDark ? '0.18' : '0.45'} />
                <stop offset="32%" stopColor="#bae6fd" stopOpacity={isDark ? '0.06' : '0.16'} />
                <stop offset="52%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>

              {/* Second hand red lacquer gradient */}
              <linearGradient id="handRed" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#ff3b5c" />
                <stop offset="50%" stopColor="#ff6b81" />
                <stop offset="100%" stopColor="#d90429" />
              </linearGradient>

              {/* Pedestal ring gradient */}
              <linearGradient id="pedestalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.1" />
                <stop offset="25%" stopColor="#38bdf8" stopOpacity="0.8" />
                <stop offset="50%" stopColor="#e0f2fe" stopOpacity="1" />
                <stop offset="75%" stopColor="#38bdf8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0.1" />
              </linearGradient>

              {/* SVG Filters */}
              <filter id="neonGlowBlue" x="-35%" y="-35%" width="170%" height="170%">
                <feGaussianBlur stdDeviation="5.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="softGlowCyan" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>

              <filter id="redHandGlow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="0" stdDeviation="3" floodColor="#ff2e55" floodOpacity={isDark ? '0.85' : '0.4'} />
              </filter>

              <filter id="watchShadow" x="-20%" y="-20%" width="140%" height="145%">
                <feDropShadow dx="0" dy="18" stdDeviation="16" floodColor="#000000" floodOpacity={isDark ? '0.78' : '0.24'} />
              </filter>

              <clipPath id="dialClip">
                <circle cx="250" cy="278" r="162" />
              </clipPath>
            </defs>

            {/* Concentric glowing pedestal base beneath the watch */}
            <g opacity={isDark ? '0.96' : '0.72'}>
              <ellipse cx="250" cy="482" rx="180" ry="26" fill="none" stroke="url(#pedestalGrad)" strokeWidth="2.4" filter="url(#softGlowCyan)" />
              <ellipse cx="250" cy="482" rx="140" ry="18" fill={isDark ? 'rgba(0,120,255,0.16)' : 'rgba(14,165,233,0.12)'} stroke="url(#pedestalGrad)" strokeWidth="3.5" />
              <ellipse cx="250" cy="482" rx="102" ry="11.5" fill={isDark ? 'rgba(56,189,248,0.22)' : 'rgba(56,189,248,0.16)'} stroke={isDark ? '#bae6fd' : '#0284c7'} strokeWidth="1.6" />
            </g>

            {/* Symmetric Left & Right Energy Arcs flanking the stopwatch */}
            <g className={isRunning ? 'animate-arc-glow' : ''} opacity={isDark ? (isRunning ? '1' : '0.72') : '0.48'}>
              <path
                d="M 48 190 A 218 218 0 0 0 48 368"
                fill="none"
                stroke="url(#sideArcGrad)"
                strokeWidth="4.5"
                strokeLinecap="round"
                filter="url(#neonGlowBlue)"
              />
              <path
                d="M 452 190 A 218 218 0 0 1 452 368"
                fill="none"
                stroke="url(#sideArcGrad)"
                strokeWidth="4.5"
                strokeLinecap="round"
                filter="url(#neonGlowBlue)"
              />
              <path
                d="M 33 220 A 232 232 0 0 0 33 336"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.55"
              />
              <path
                d="M 467 220 A 232 232 0 0 1 467 336"
                fill="none"
                stroke="#0ea5e9"
                strokeWidth="1.4"
                strokeLinecap="round"
                opacity="0.55"
              />
            </g>

            {/* Interactive Left Pusher (Lap / Reset) */}
            <g
              className="cursor-pointer transition-transform duration-150"
              style={{
                transform: pressedPusher === 'left' ? 'translate(5px, 6px)' : 'translate(0, 0)',
              }}
              onClick={() => triggerPusher('left', onResetPusherClick)}
              role="button"
              tabIndex={0}
              aria-label="Reset stopwatch (side pusher)"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerPusher('left', onResetPusherClick);
                }
              }}
            >
              <title>Reset Stopwatch</title>
              <g transform="rotate(-38 118 116)">
                <rect x="103" y="96" width="30" height="32" rx="3" fill="url(#pusherMetal)" stroke="#0f172a" strokeWidth="1" />
                <rect x="92" y="72" width="52" height="27" rx="5" fill="url(#pusherMetal)" stroke="#1e293b" strokeWidth="1.2" />
                {/* Knurled grooves */}
                <line x1="100" y1="74" x2="100" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="109" y1="74" x2="109" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="118" y1="74" x2="118" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="127" y1="74" x2="127" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="136" y1="74" x2="136" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <rect x="93" y="73" width="50" height="4" rx="2" fill="rgba(255,255,255,0.6)" />
              </g>
            </g>

            {/* Interactive Right Pusher (Lap) */}
            <g
              className="cursor-pointer transition-transform duration-150"
              style={{
                transform: pressedPusher === 'right' ? 'translate(-5px, 6px)' : 'translate(0, 0)',
              }}
              onClick={() => triggerPusher('right', onSidePusherClick)}
              role="button"
              tabIndex={0}
              aria-label="Record lap (side pusher)"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerPusher('right', onSidePusherClick);
                }
              }}
            >
              <title>Record Lap</title>
              <g transform="rotate(38 382 116)">
                <rect x="367" y="96" width="30" height="32" rx="3" fill="url(#pusherMetal)" stroke="#0f172a" strokeWidth="1" />
                <rect x="356" y="72" width="52" height="27" rx="5" fill="url(#pusherMetal)" stroke="#1e293b" strokeWidth="1.2" />
                <line x1="364" y1="74" x2="364" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="373" y1="74" x2="373" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="382" y1="74" x2="382" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="391" y1="74" x2="391" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <line x1="400" y1="74" x2="400" y2="97" stroke="rgba(15,23,42,0.45)" strokeWidth="1.5" />
                <rect x="357" y="73" width="50" height="4" rx="2" fill="rgba(255,255,255,0.6)" />
              </g>
            </g>

            {/* Interactive Top Crown (Start / Pause / Resume) */}
            <g
              className="cursor-pointer transition-transform duration-150"
              style={{
                transform: pressedPusher === 'top' ? 'translateY(6px)' : 'translateY(0)',
              }}
              onClick={() => triggerPusher('top', onTopPusherClick)}
              role="button"
              tabIndex={0}
              aria-label="Start or pause stopwatch (top crown)"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  triggerPusher('top', onTopPusherClick);
                }
              }}
            >
              <title>{isRunning ? 'Pause Stopwatch' : 'Start Stopwatch'}</title>
              {/* Neck stem */}
              <rect x="228" y="47" width="44" height="36" rx="4" fill="url(#pusherMetal)" stroke="#0f172a" strokeWidth="1.2" />
              {/* Collar ring */}
              <rect x="218" y="70" width="64" height="10" rx="3" fill="url(#pusherMetal)" stroke="#0f172a" strokeWidth="1" />
              {/* Knurled main crown cap */}
              <rect x="212" y="18" width="76" height="33" rx="6" fill="url(#pusherMetal)" stroke="#1e293b" strokeWidth="1.4" />
              {[222, 232, 242, 252, 262, 272, 280].map((x) => (
                <line key={x} x1={x} y1="20" x2={x} y2="49" stroke="rgba(15,23,42,0.42)" strokeWidth="1.8" />
              ))}
              <rect x="216" y="20" width="68" height="4.5" rx="2" fill="rgba(255,255,255,0.72)" />
              {/* Top crown status hairline accent */}
              <rect x="234" y="46" width="32" height="3" rx="1.5" fill={isRunning ? '#38bdf8' : 'rgba(56,189,248,0.45)'} />
            </g>

            {/* Outer Chrome Watch Body with drop shadow */}
            <g filter="url(#watchShadow)">
              <circle cx="250" cy="278" r="198" fill="url(#chromeOuter)" stroke="#0a1220" strokeWidth="2" />
              {/* Recessed dark metallic groove */}
              <circle cx="250" cy="278" r="186" fill="#09111f" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
              {/* Secondary polished inner bezel */}
              <circle cx="250" cy="278" r="181" fill="url(#chromeInner)" stroke="#0b1526" strokeWidth="1.5" />
            </g>

            {/* Electric blue neon inner ring */}
            <circle
              cx="250"
              cy="278"
              r="170"
              fill={isDark ? '#030816' : '#e2ecf8'}
              stroke="url(#electricRing)"
              strokeWidth="4.2"
              filter={isDark ? 'url(#neonGlowBlue)' : undefined}
            />

            {/* Main dial background */}
            <circle
              cx="250"
              cy="278"
              r="164"
              fill={isDark ? 'url(#dialFaceDark)' : 'url(#dialFaceLight)'}
              stroke={isDark ? 'rgba(56,189,248,0.42)' : 'rgba(2,132,199,0.28)'}
              strokeWidth="1.2"
            />

            {/* Smooth animated electric progress arc tracking current 60s sweep */}
            <circle
              ref={progressArcRef}
              cx="250"
              cy="278"
              r="165"
              fill="none"
              stroke={isDark ? '#7dd3fc' : '#0284c7'}
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference}
              transform="rotate(-90 250 278)"
              opacity={isDark ? '0.92' : '0.85'}
            />

            {/* Inner delicate guide circles */}
            <circle
              cx="250"
              cy="278"
              r="138"
              fill="none"
              stroke={isDark ? 'rgba(56,189,248,0.12)' : 'rgba(2,132,199,0.12)'}
              strokeWidth="1"
            />

            {/* Detailed Dial Tick Marks */}
            <g>
              {mainTicks.map((t) => (
                <line
                  key={t.i}
                  x1={t.x1}
                  y1={t.y1}
                  x2={t.x2}
                  y2={t.y2}
                  stroke={
                    t.isFiveSec
                      ? isDark
                        ? '#e0f2fe'
                        : '#0f172a'
                      : t.isOneSec
                        ? isDark
                          ? 'rgba(186,230,253,0.72)'
                          : 'rgba(15,23,42,0.52)'
                        : isDark
                          ? 'rgba(56,189,248,0.34)'
                          : 'rgba(2,132,199,0.32)'
                  }
                  strokeWidth={t.isFiveSec ? 3 : t.isOneSec ? 1.4 : 0.8}
                  strokeLinecap="round"
                />
              ))}
            </g>

            {/* Dial Numerals (60, 5, 10 ... 55) */}
            <g>
              {numerals.map((n) => (
                <text
                  key={n.val}
                  x={n.x}
                  y={n.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  className="font-display font-bold"
                  fontSize="18"
                  fill={isDark ? '#f1f7ff' : '#0f172a'}
                  style={isDark ? { textShadow: '0 0 10px rgba(56,189,248,0.45)' } : undefined}
                >
                  {n.val}
                </text>
              ))}
            </g>

            {/* Unique TIVORIQ Stopwatch Emblem inside upper dial face */}
            <g transform="translate(250, 206)" opacity={isDark ? '0.96' : '0.92'}>
              {/* Sleek top actuator stem */}
              <rect x="-3.5" y="-16" width="7" height="3.2" rx="1.2" fill="#38bdf8" />
              <line x1="0" y1="-12.8" x2="0" y2="-10.2" stroke={isDark ? '#bae6fd' : '#0284c7'} strokeWidth="1.8" />
              {/* Precision open chronometer ring */}
              <path
                d="M -6.5 -8.5 A 10.5 10.5 0 1 0 6.5 -8.5"
                fill="none"
                stroke={isDark ? '#dbeafe' : '#0f172a'}
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              {/* Electric blue high-precision timing arc */}
              <path
                d="M 0 -10.5 A 10.5 10.5 0 0 1 10.2 -2.2"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              {/* Diagonal split-second needle */}
              <line x1="0" y1="0" x2="5.6" y2="-5.4" stroke="#38bdf8" strokeWidth="1.9" strokeLinecap="round" />
              <circle cx="0" cy="0" r="1.9" fill={isDark ? '#f8fafc' : '#0f172a'} />
              <text
                y="26"
                textAnchor="middle"
                className="font-display font-bold"
                fontSize="14.5"
                letterSpacing="3.8"
                fill={isDark ? '#e2e8f0' : '#0f172a'}
              >
                TIVORIQ
              </text>
            </g>

            {/* Analog Mode Chronograph Sub-dials */}
            {mode === 'analog' && (
              <g>
                {/* Left 30-minute sub-dial */}
                <g>
                  <circle
                    cx="188"
                    cy="292"
                    r="35"
                    fill={isDark ? 'rgba(6, 18, 40, 0.85)' : 'rgba(226, 238, 250, 0.9)'}
                    stroke={isDark ? 'rgba(56,189,248,0.5)' : 'rgba(2,132,199,0.45)'}
                    strokeWidth="1.4"
                  />
                  {subTicks30.map((t) => (
                    <line
                      key={t.i}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.major ? (isDark ? '#e0f2fe' : '#0f172a') : isDark ? 'rgba(125,211,252,0.45)' : 'rgba(15,23,42,0.35)'}
                      strokeWidth={t.major ? 1.5 : 0.9}
                    />
                  ))}
                  <text x="188" y="274" textAnchor="middle" fontSize="8" fill={isDark ? '#bae6fd' : '#334155'} className="font-mono-num">
                    30
                  </text>
                  <text x="188" y="314" textAnchor="middle" fontSize="7" fill={isDark ? '#7dd3fc' : '#0369a1'} className="font-display font-semibold">
                    MIN
                  </text>
                  <g ref={subMinHandRef} transform="rotate(0 188 292)">
                    <line x1="188" y1="297" x2="188" y2="264" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
                    <circle cx="188" cy="292" r="3" fill="#e2e8f0" stroke="#0284c7" strokeWidth="1" />
                  </g>
                </g>

                {/* Right 1/10th & sub-second sub-dial */}
                <g>
                  <circle
                    cx="312"
                    cy="292"
                    r="35"
                    fill={isDark ? 'rgba(6, 18, 40, 0.85)' : 'rgba(226, 238, 250, 0.9)'}
                    stroke={isDark ? 'rgba(56,189,248,0.5)' : 'rgba(2,132,199,0.45)'}
                    strokeWidth="1.4"
                  />
                  {subTicks10.map((t) => (
                    <line
                      key={t.i}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.major ? (isDark ? '#e0f2fe' : '#0f172a') : isDark ? 'rgba(125,211,252,0.45)' : 'rgba(15,23,42,0.35)'}
                      strokeWidth={t.major ? 1.5 : 0.9}
                    />
                  ))}
                  <text x="312" y="274" textAnchor="middle" fontSize="8" fill={isDark ? '#bae6fd' : '#334155'} className="font-mono-num">
                    1.0
                  </text>
                  <text x="312" y="314" textAnchor="middle" fontSize="7" fill={isDark ? '#7dd3fc' : '#0369a1'} className="font-display font-semibold">
                    SEC/10
                  </text>
                  <g ref={subTenthHandRef} transform="rotate(0 312 292)">
                    <line x1="312" y1="297" x2="312" y2="264" stroke="#f43f5e" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="312" cy="292" r="3" fill="#e2e8f0" stroke="#e11d48" strokeWidth="1" />
                  </g>
                </g>
              </g>
            )}

            {/* Central Minute Hand (prominent in analog mode) */}
            <g
              ref={minuteHandRef}
              transform="rotate(0 250 278)"
              opacity={mode === 'analog' ? '1' : '0'}
              className="transition-opacity duration-200"
            >
              <polygon
                points="246.5,278 250,180 253.5,278 252,300 248,300"
                fill={isDark ? '#e2e8f0' : '#0f172a'}
                stroke={isDark ? '#38bdf8' : '#0284c7'}
                strokeWidth="0.9"
              />
            </g>

            {/* Primary Sweeping Electric-Red Second Hand */}
            <g ref={secondHandRef} transform="rotate(0 250 278)" filter="url(#redHandGlow)">
              {/* Counterbalance tail */}
              <polygon points="247,278 253,278 251.8,314 248.2,314" fill="url(#handRed)" />
              <circle cx="250" cy="316" r="4.2" fill="#0f172a" stroke="#ff4d6d" strokeWidth="1.8" />
              {/* Main needle */}
              <polygon points="247.4,278 252.6,278 250.9,134 249.1,134" fill="url(#handRed)" />
            </g>

            {/* Center Metallic Cap Pivot */}
            <circle cx="250" cy="278" r="10.5" fill="url(#chromeOuter)" stroke="#09111f" strokeWidth="1.2" />
            <circle cx="250" cy="278" r="6.8" fill="#111827" stroke="#ff4d6d" strokeWidth="1.8" />
            <circle cx="250" cy="278" r="2.8" fill="#ffccd5" />

            {/* Subtle curved sapphire crystal glare */}
            <g clipPath="url(#dialClip)" pointerEvents="none">
              <ellipse cx="215" cy="195" rx="185" ry="98" fill="url(#glassGlare)" transform="rotate(-18 215 195)" />
              <path
                d="M 105 245 Q 250 118 395 245"
                fill="none"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.4"
              />
            </g>
          </svg>

          {/* Crisp HTML/CSS Digital Readout Overlay inside the Dial Face */}
          <div
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-20 flex flex-col items-center transition-all duration-300 ${
              mode === 'digital' ? 'top-[56%]' : 'top-[65.5%]'
            }`}
          >
            <div
              className={`font-mono-num font-bold leading-none flex items-baseline tracking-[0.015em] ${
                mode === 'digital'
                  ? precision === 'ms'
                    ? 'text-[1.52rem] sm:text-[1.92rem] lg:text-[2.25rem] xl:text-[2.45rem]'
                    : 'text-[1.74rem] sm:text-[2.15rem] lg:text-[2.58rem] xl:text-[2.78rem]'
                  : 'text-[0.95rem] sm:text-[1.1rem] lg:text-[1.2rem] px-3 py-1.5 rounded-lg border border-sky-400/35 bg-slate-950/75 dark:bg-slate-950/80 text-white'
              } ${isDark ? 'text-white' : mode === 'digital' ? 'text-slate-950' : 'text-white'}`}
              style={
                isDark && mode === 'digital'
                  ? { textShadow: '0 0 18px rgba(56,189,248,0.4), 0 2px 10px rgba(0,0,0,0.85)' }
                  : undefined
              }
            >
              <span ref={hoursRef}>00</span>
              <span className={isDark ? 'text-sky-200/80 mx-[1px]' : mode === 'digital' ? 'text-slate-700 mx-[1px]' : 'text-sky-200/80 mx-[1px]'}>:</span>
              <span ref={minutesRef}>00</span>
              <span className={isDark ? 'text-sky-200/80 mx-[1px]' : mode === 'digital' ? 'text-slate-700 mx-[1px]' : 'text-sky-200/80 mx-[1px]'}>:</span>
              <span ref={secondsRef}>00</span>
              <span
                className={`mx-[1px] ${
                  isDark ? 'text-sky-400' : mode === 'digital' ? 'text-sky-600' : 'text-sky-400'
                }`}
              >
                .
              </span>
              <span
                ref={fractionRef}
                className={`${
                  mode === 'digital'
                    ? precision === 'ms'
                      ? 'text-[1.42rem] sm:text-[1.76rem] lg:text-[2.1rem] xl:text-[2.25rem]'
                      : 'text-[1.68rem] sm:text-[2.05rem] lg:text-[2.45rem] xl:text-[2.65rem]'
                    : ''
                } ${isDark ? 'text-sky-400' : mode === 'digital' ? 'text-sky-600' : 'text-sky-400'}`}
                style={
                  isDark && mode === 'digital'
                    ? { textShadow: '0 0 16px rgba(56,189,248,0.75)' }
                    : undefined
                }
              >
                {initialZeroFrac}
              </span>
            </div>

            {mode === 'digital' && (
              <div
                className={`mt-1.5 grid grid-cols-4 gap-3 sm:gap-5 text-[0.54rem] sm:text-[0.64rem] font-display font-semibold tracking-[0.16em] ${
                  isDark ? 'text-sky-200/75' : 'text-slate-600'
                }`}
              >
                <span className="text-center">HOURS</span>
                <span className="text-center">MINUTES</span>
                <span className="text-center">SECONDS</span>
                <span className={`text-center ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>MS</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }
);
