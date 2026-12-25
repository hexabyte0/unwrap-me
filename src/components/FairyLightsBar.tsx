import { soundEngine } from '../utils/soundEngine';

interface FairyLightsBarProps {
  litBulbs: boolean[];
  onToggleBulb: (index: number) => void;
}

const BULB_COORDS = [
  { x: 55, y: 18, hue: '#F5C96A' },
  { x: 145, y: 31, hue: '#F29F58' },
  { x: 240, y: 39, hue: '#F7DC94' },
  { x: 340, y: 42, hue: '#E6685C' },
  { x: 445, y: 38, hue: '#F5C96A' },
  { x: 550, y: 29, hue: '#F7DC94' },
  { x: 655, y: 38, hue: '#F29F58' },
  { x: 760, y: 42, hue: '#F5C96A' },
  { x: 860, y: 39, hue: '#E6685C' },
  { x: 955, y: 31, hue: '#F7DC94' },
  { x: 1045, y: 18, hue: '#F5C96A' },
];

export function FairyLightsBar({ litBulbs, onToggleBulb }: FairyLightsBarProps) {
  const handleBulbClick = (index: number) => {
    soundEngine.playBulbClick(index);
    onToggleBulb(index);
  };

  return (
    <div className="relative mx-auto w-full max-w-[1160px] select-none overflow-visible px-2 pt-1">
      <svg
        viewBox="0 0 1100 72"
        className="h-14 w-full overflow-visible sm:h-16"
        role="group"
        aria-label="Filo di luci natalizie interattivo"
      >
        <defs>
          <radialGradient id="warmBulbGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF4CC" stopOpacity="0.95" />
            <stop offset="45%" stopColor="#E6B255" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#E6B255" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Draped dark copper wire */}
        <path
          d="M 10,8 Q 275,54 550,26 Q 825,54 1090,8"
          fill="none"
          stroke="rgba(218, 192, 142, 0.34)"
          strokeWidth="1.6"
        />

        {BULB_COORDS.map((bulb, idx) => {
          const isLit = litBulbs[idx] ?? false;
          return (
            <g
              key={bulb.x}
              transform={`translate(${bulb.x}, ${bulb.y})`}
              onClick={() => handleBulbClick(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleBulbClick(idx);
                }
              }}
              role="button"
              tabIndex={0}
              aria-pressed={isLit}
              aria-label={`Lampadina natalizia ${idx + 1}: ${isLit ? 'accesa' : 'spenta'}`}
              className="cursor-pointer outline-none"
            >
              {/* Soft halo when lit */}
              <circle
                cx="0"
                cy="14"
                r={isLit ? 26 : 0}
                fill="url(#warmBulbGlow)"
                className="transition-opacity duration-300"
                style={{ opacity: isLit ? 0.95 : 0 }}
              />

              {/* Brass socket */}
              <rect
                x="-3.5"
                y="0"
                width="7"
                height="6"
                rx="1.5"
                fill="#7D6946"
              />

              {/* Vintage teardrop glass bulb */}
              <path
                d="M -4,6 C -7,11 -6.5,20 0,21.5 C 6.5,20 7,11 4,6 Z"
                fill={isLit ? bulb.hue : '#23352F'}
                stroke={isLit ? '#FFF5D6' : 'rgba(218, 192, 142, 0.35)'}
                strokeWidth={isLit ? '1.1' : '0.9'}
                className="transition-all duration-200"
              />

              {/* Filament highlight */}
              {isLit && (
                <ellipse
                  cx="-1.4"
                  cy="12"
                  rx="1.4"
                  ry="3"
                  fill="#FFFDF5"
                  opacity="0.75"
                />
              )}

              {/* Generous invisible hit area for touch accessibility */}
              <circle cx="0" cy="12" r="22" fill="transparent" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
