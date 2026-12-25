import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface FireworksRitualProps {
  recipient: string;
  onStepFeedback: () => void;
  onComplete: () => void;
}

interface StageRocket {
  x: number;
  y: number;
  targetY: number;
  vy: number;
  color: string;
}

interface StageSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
}

const TOTAL_FIREWORKS = 3;

const BURST_COLORS = [
  ['#FFF7DC', '#F5CB6C', '#E49B46'],
  ['#FFFDF7', '#F2D694', '#E27A64'],
  ['#FFF6DF', '#EAC064', '#9BC7EC'],
];

const DEFAULT_TARGETS = [
  { rx: 0.28, ry: 0.34 },
  { rx: 0.72, ry: 0.3 },
  { rx: 0.5, ry: 0.25 },
];

export function FireworksRitual({
  recipient,
  onStepFeedback,
  onComplete,
}: FireworksRitualProps) {
  const [launchedCount, setLaunchedCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<StageRocket[]>([]);
  const sparksRef = useRef<StageSpark[]>([]);
  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const spawnExplosion = useCallback((x: number, y: number, paletteIdx: number) => {
    const palette = BURST_COLORS[paletteIdx % BURST_COLORS.length];
    const outerCount = 46;
    for (let i = 0; i < outerCount; i += 1) {
      const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.1;
      const speed = 1.9 + Math.random() * 3.4;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.013 + Math.random() * 0.011,
        color: palette[i % palette.length],
        size: 1.6 + Math.random() * 1.9,
      });
    }
    // Inner golden core ring
    for (let i = 0; i < 18; i += 1) {
      const angle = (Math.PI * 2 * i) / 18;
      const speed = 0.8 + Math.random() * 1.1;
      sparksRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.019,
        color: '#FFF9E8',
        size: 1.5,
      });
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let rafId = 0;
    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Soft translucent fade for luminous firework trails
      ctx.fillStyle = 'rgba(10, 15, 30, 0.24)';
      ctx.fillRect(0, 0, w, h);

      // Update & draw ascending rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i -= 1) {
        const r = rocketsRef.current[i];
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFF6D8';
        ctx.fill();

        // Trail ember
        sparksRef.current.push({
          x: r.x + (Math.random() - 0.5) * 2,
          y: r.y + 3,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.7 + Math.random() * 0.6,
          alpha: 0.75,
          decay: 0.055,
          color: r.color,
          size: 1.2,
        });

        if (r.y <= r.targetY || r.vy > -1.2) {
          spawnExplosion(r.x, r.y, i + Math.floor(r.x));
          rocketsRef.current.splice(i, 1);
        }
      }

      // Update & draw starburst particles
      for (let i = sparksRef.current.length - 1; i >= 0; i -= 1) {
        const s = sparksRef.current[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.968;
        s.vy = s.vy * 0.968 + 0.048;
        s.alpha -= s.decay;

        if (s.alpha <= 0.02) {
          sparksRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, s.alpha);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [spawnExplosion]);

  const launchFireworkAt = (rx?: number, ry?: number) => {
    if (completedRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const targetPreset = DEFAULT_TARGETS[launchedCount % DEFAULT_TARGETS.length];
    const x = (rx ?? targetPreset.rx) * rect.width;
    const targetY = (ry ?? targetPreset.ry) * rect.height;

    const palette = BURST_COLORS[launchedCount % BURST_COLORS.length];
    rocketsRef.current.push({
      x,
      y: rect.height - 16,
      targetY,
      vy: -8.6,
      color: palette[1],
    });

    soundEngine.playFireworkBurst(launchedCount);
    onStepFeedback();

    const nextCount = Math.min(TOTAL_FIREWORKS, launchedCount + 1);
    setLaunchedCount(nextCount);

    if (nextCount >= TOTAL_FIREWORKS && !completedRef.current) {
      completedRef.current = true;
      trackEvent('fuochi_artificio');
      // Grand celebratory extra bursts right before revealing the card
      const t1 = window.setTimeout(() => {
        soundEngine.playRevealFanfare();
        spawnExplosion(rect.width * 0.24, rect.height * 0.28, 0);
        spawnExplosion(rect.width * 0.76, rect.height * 0.26, 1);
        onStepFeedback();
      }, 360);
      const t2 = window.setTimeout(() => {
        onComplete();
      }, 1050);
      timersRef.current.push(t1, t2);
    }
  };

  const handleSkyClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = Math.min(0.86, Math.max(0.14, (e.clientX - rect.left) / rect.width));
    const ry = Math.min(0.56, Math.max(0.16, (e.clientY - rect.top) / rect.height));
    launchFireworkAt(rx, ry);
  };

  const statusText =
    launchedCount === 0
      ? 'Tocca il cielo notturno o premi il pulsante per lanciare i fuochi (0/3)'
      : launchedCount < TOTAL_FIREWORKS
        ? `Il cielo si accende! Lancia altri fuochi per svelare il 2027 (${launchedCount}/${TOTAL_FIREWORKS})`
        : 'Buon 2027 · I fuochi illuminano il tuo biglietto…';

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-[#E6C57B]/85 uppercase">
        Capodanno 2027 · Fuochi nel cielo
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBD0DE] tabular-nums">
        {statusText}
      </p>

      {/* Interactive Midnight Fireworks Sky Canvas */}
      <div
        onClick={handleSkyClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            launchFireworkAt();
          }
        }}
        aria-label="Cielo di mezzanotte: clicca per far scoppiare i fuochi d’artificio"
        className="group relative mt-7 mb-7 h-[270px] w-full max-w-[540px] cursor-crosshair overflow-hidden rounded-xl border border-[#E5BC64]/28 bg-gradient-to-b from-[#090F22] via-[#101A36] to-[#17213E] shadow-[0_26px_54px_rgba(3,6,16,0.6)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5BC64] sm:h-[296px]"
      >
        {/* Subtle static stars */}
        <svg
          viewBox="0 0 540 296"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <g fill="#F8E7B8" opacity="0.55">
            <circle cx="62" cy="44" r="1.2" />
            <circle cx="138" cy="28" r="1.5" />
            <circle cx="215" cy="54" r="1" />
            <circle cx="310" cy="30" r="1.6" />
            <circle cx="404" cy="48" r="1.1" />
            <circle cx="476" cy="34" r="1.4" />
            <circle cx="94" cy="96" r="1" />
            <circle cx="448" cy="94" r="1.2" />
          </g>
        </svg>

        {/* Live Interactive Canvas for Rockets & Starbursts */}
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

        {/* Subtle click-target hints before all fireworks are launched */}
        {launchedCount < TOTAL_FIREWORKS && (
          <div className="pointer-events-none absolute inset-x-0 top-5 flex justify-center">
            <span className="text-xs font-medium tracking-wide text-[#E9D3A1]/75">
              Tocca un punto qualsiasi del cielo
            </span>
          </div>
        )}

        {/* Italian Rooftop & Bell Tower Skyline Silhouette */}
        <svg
          viewBox="0 0 540 76"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[72px] w-full"
        >
          <path
            d="M0,76 L0,44 L34,44 L34,34 L62,24 L90,34 L90,48 L128,48 L128,36 L166,36 L166,52 L212,52 L212,26 L236,14 L260,26 L260,46 L310,46 L310,32 L348,32 L348,50 L388,50 L388,18 L400,6 L412,18 L412,44 L456,44 L456,34 L500,34 L500,48 L540,48 L540,76 Z"
            fill="#070B18"
          />
          {/* Warm glowing windows in the village below */}
          <g fill="#F0C264" opacity="0.82">
            <rect x="48" y="48" width="6" height="8" rx="1" />
            <rect x="64" y="48" width="6" height="8" rx="1" />
            <rect x="142" y="46" width="6" height="8" rx="1" />
            <rect x="232" y="34" width="8" height="10" rx="1" />
            <rect x="324" y="44" width="6" height="8" rx="1" />
            <circle cx="400" cy="28" r="5" fill="#FCE29C" />
            <rect x="472" y="46" width="6" height="8" rx="1" />
          </g>
        </svg>
      </div>

      {/* Primary Firework Launch CTA */}
      <button
        type="button"
        onClick={() => launchFireworkAt()}
        disabled={launchedCount >= TOTAL_FIREWORKS}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#D8A94E] px-7 py-2.5 text-sm font-semibold text-[#161108] shadow-[0_10px_28px_rgba(216,169,78,0.34)] transition-all duration-200 hover:bg-[#E7BD68] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7E0A3] disabled:opacity-65 whitespace-nowrap shrink-0 tabular-nums"
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>
          {launchedCount >= TOTAL_FIREWORKS
            ? 'Svelando gli auguri…'
            : `Lancia un fuoco d’artificio (${launchedCount}/${TOTAL_FIREWORKS})`}
        </span>
      </button>
    </div>
  );
}
