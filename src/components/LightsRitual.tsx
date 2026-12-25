import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface LightsRitualProps {
  recipient: string;
  onLightsLitChange: (litCount: number, total: number) => void;
  onStepFeedback: () => void;
  onComplete: () => void;
}

const TREE_BULBS = [
  { id: 0, x: 140, y: 84, color: '#F7D683' },
  { id: 1, x: 112, y: 120, color: '#F2A057' },
  { id: 2, x: 168, y: 124, color: '#F7DF9C' },
  { id: 3, x: 96, y: 162, color: '#E36B5B' },
  { id: 4, x: 144, y: 158, color: '#F7D683' },
  { id: 5, x: 186, y: 168, color: '#F2A057' },
  { id: 6, x: 82, y: 206, color: '#F7DF9C' },
  { id: 7, x: 136, y: 204, color: '#E36B5B' },
  { id: 8, x: 196, y: 210, color: '#F7D683' },
];

export function LightsRitual({
  recipient,
  onLightsLitChange,
  onStepFeedback,
  onComplete,
}: LightsRitualProps) {
  const [litIds, setLitIds] = useState<number[]>([]);
  const [isCascading, setIsCascading] = useState(false);
  const completedRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  useEffect(() => {
    onLightsLitChange(litIds.length, TREE_BULBS.length);
    if (litIds.length === TREE_BULBS.length && !completedRef.current) {
      completedRef.current = true;
      trackEvent('luci_accese');
      const t = window.setTimeout(() => {
        soundEngine.playRevealFanfare();
        onStepFeedback();
        const t2 = window.setTimeout(() => {
          onComplete();
        }, 720);
        timersRef.current.push(t2);
      }, 260);
      timersRef.current.push(t);
    }
  }, [litIds, onComplete, onLightsLitChange, onStepFeedback]);

  const toggleBulb = (id: number) => {
    if (completedRef.current) return;
    setLitIds((prev) => {
      if (prev.includes(id)) return prev;
      soundEngine.playBulbClick(prev.length);
      return [...prev, id];
    });
  };

  const handleLightAll = () => {
    if (completedRef.current || isCascading) return;
    setIsCascading(true);
    const remaining = TREE_BULBS.map((b) => b.id).filter((id) => !litIds.includes(id));

    // Light from bottom branches upward for a warm tree-lighting sequence
    const ordered = [...remaining].reverse();
    ordered.forEach((id, idx) => {
      const timer = window.setTimeout(() => {
        soundEngine.playBulbClick(litIds.length + idx);
        setLitIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      }, idx * 95);
      timersRef.current.push(timer);
    });
  };

  const allLit = litIds.length === TREE_BULBS.length;
  const glowRatio = litIds.length / TREE_BULBS.length;

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-[#D8C5A0]/80 uppercase">
        Accendi l’abete di Natale
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CFC8BC]">
        {allLit
          ? 'Tutte le luci splendono · Il messaggio sta apparendo…'
          : `Tocca le lampadine sull’abete oppure premi l’interruttore (${litIds.length}/${TREE_BULBS.length} accese)`}
      </p>

      {/* Interactive Evergreen Tree SVG */}
      <div className="relative mt-6 mb-7 flex h-[290px] w-full max-w-[340px] items-center justify-center sm:h-[310px]">
        {/* Warm ambient glow scaling with lit bulbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(235, 190, 102, 0.34) 0%, rgba(235, 190, 102, 0.08) 50%, transparent 72%)',
            opacity: 0.12 + glowRatio * 0.88,
          }}
        />

        <svg
          viewBox="0 0 280 290"
          className="h-full w-full overflow-visible drop-shadow-[0_22px_34px_rgba(0,0,0,0.45)]"
          role="group"
          aria-label="Albero di Natale con luci da accendere"
        >
          <defs>
            <linearGradient id="firGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor={allLit ? '#275E49' : '#1B4335'} />
              <stop offset="100%" stopColor={allLit ? '#133528' : '#0E261E'} />
            </linearGradient>
            <radialGradient id="treeBulbHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FFF5D4" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#E6B255" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#E6B255" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="140" cy="272" rx="76" ry="10" fill="rgba(4, 11, 9, 0.55)" />

          {/* Wooden trunk */}
          <rect x="128" y="232" width="24" height="36" rx="3" fill="#4E3524" />

          {/* Layered alpine evergreen boughs */}
          <path
            d="M 140,42 L 194,114 L 166,110 L 214,174 L 178,168 L 230,236 L 50,236 L 102,168 L 66,174 L 114,110 L 86,114 Z"
            fill="url(#firGrad)"
            stroke="rgba(226, 198, 146, 0.22)"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />

          {/* Subtle golden garland threads across branches */}
          <path
            d="M 102,118 Q 140,136 178,120 M 84,166 Q 140,188 198,164 M 66,214 Q 140,236 214,210"
            fill="none"
            stroke={allLit ? 'rgba(235, 198, 122, 0.6)' : 'rgba(218, 192, 142, 0.22)'}
            strokeWidth="1.3"
            strokeDasharray="3 4"
            className="transition-colors duration-500"
          />

          {/* Top 8-point Bethlehem star (illuminates when all bulbs are lit) */}
          <g transform="translate(140, 34)">
            <circle
              cx="0"
              cy="0"
              r={allLit ? 32 : 0}
              fill="url(#treeBulbHalo)"
              className="transition-all duration-500"
              style={{ opacity: allLit ? 1 : 0 }}
            />
            <path
              d="M 0,-17 L 3.8,-4.5 L 16,0 L 3.8,4.5 L 0,17 L -3.8,4.5 L -16,0 L -3.8,-4.5 Z"
              fill={allLit ? '#FCE29F' : '#3C4E46'}
              stroke={allLit ? '#FFF8E0' : 'rgba(226, 198, 146, 0.35)'}
              strokeWidth="1"
              className="transition-all duration-500"
            />
          </g>

          {/* Interactive clickable Christmas bulbs */}
          {TREE_BULBS.map((bulb) => {
            const isLit = litIds.includes(bulb.id);
            return (
              <g
                key={bulb.id}
                transform={`translate(${bulb.x}, ${bulb.y})`}
                onClick={() => toggleBulb(bulb.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleBulb(bulb.id);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-pressed={isLit}
                aria-label={`Accendi luce ${bulb.id + 1}`}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx="0"
                  cy="0"
                  r={isLit ? 24 : 0}
                  fill="url(#treeBulbHalo)"
                  className="transition-opacity duration-300"
                  style={{ opacity: isLit ? 0.95 : 0 }}
                />
                <circle
                  cx="0"
                  cy="0"
                  r="8"
                  fill={isLit ? bulb.color : '#22362F'}
                  stroke={isLit ? '#FFF8E2' : 'rgba(226, 198, 146, 0.45)'}
                  strokeWidth="1.4"
                  className="transition-all duration-200"
                />
                {isLit && (
                  <circle cx="-2.2" cy="-2.2" r="2.2" fill="#FFFFFF" opacity="0.78" />
                )}
                {/* Touch target >= 40px */}
                <circle cx="0" cy="0" r="20" fill="transparent" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Tactile Master Switch CTA */}
      <button
        type="button"
        onClick={handleLightAll}
        disabled={allLit || isCascading}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#D8A94E] px-7 py-2.5 text-sm font-semibold text-[#17120A] shadow-[0_10px_28px_rgba(216,169,78,0.3)] transition-all duration-200 hover:bg-[#E5BA64] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5DBA0] disabled:opacity-65 whitespace-nowrap shrink-0"
      >
        {allLit ? 'Luci accese…' : 'Accendi tutte le luci'}
      </button>
    </div>
  );
}
