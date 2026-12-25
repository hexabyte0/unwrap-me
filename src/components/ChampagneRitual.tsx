import { useState } from 'react';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface ChampagneRitualProps {
  recipient: string;
  onStepFeedback: () => void;
  onComplete: () => void;
}

const FIZZ_BUBBLES = Array.from({ length: 16 }, (_, idx) => ({
  id: idx,
  dx: ((idx % 7) - 3) * 18 + (idx % 2 === 0 ? 6 : -6),
  dy: -75 - (idx % 5) * 26,
  size: idx % 3 === 0 ? 6 : 4,
  delay: `${(idx % 5) * 55}ms`,
}));

export function ChampagneRitual({
  recipient,
  onStepFeedback,
  onComplete,
}: ChampagneRitualProps) {
  // 0 = sealed bottle, 1 = wire cage untwisted (ready to pop), 2 = cork popped!
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [isShaking, setIsShaking] = useState(false);

  const handleAdvance = () => {
    if (stage === 0) {
      soundEngine.playRibbonUntie();
      setIsShaking(true);
      setStage(1);
      onStepFeedback();
      window.setTimeout(() => setIsShaking(false), 550);
    } else if (stage === 1) {
      soundEngine.playCorkPop();
      setStage(2);
      trackEvent('spumante_stappato');
      onStepFeedback();
      window.setTimeout(() => {
        soundEngine.playRevealFanfare();
        onComplete();
      }, 820);
    }
  };

  const stepLabel =
    stage === 0
      ? 'Passo 1 di 2 · Sciogli la gabbietta dorata dello spumante'
      : stage === 1
        ? 'Passo 2 di 2 · Stappa la bottiglia per brindare al 2027'
        : 'Cin cin! Il tuo biglietto sta apparendo…';

  const ctaLabel =
    stage === 0
      ? 'Sciogli la gabbietta'
      : stage === 1
        ? 'Stappa per brindare'
        : 'Buon 2027…';

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-[#E6C57B]/85 uppercase">
        Brindisi di Capodanno
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBD0DE]">
        {stepLabel}
      </p>

      {/* Vintage Italian Spumante Bottle Stage */}
      <div className="relative mt-7 mb-7 flex h-[286px] w-full max-w-[340px] items-center justify-center">
        {/* Golden champagne aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-all duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 45%, rgba(235, 194, 108, 0.35) 0%, rgba(235, 194, 108, 0.08) 50%, transparent 72%)',
            opacity: stage === 0 ? 0.28 : stage === 1 ? 0.62 : 1,
            transform: stage === 2 ? 'scale(1.22)' : 'scale(1)',
          }}
        />

        {/* Sparkling bubbles spraying when cork pops */}
        {stage === 2 && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {FIZZ_BUBBLES.map((b) => (
              <span
                key={b.id}
                className="absolute left-1/2 top-[28%] rounded-full bg-[#FBE5A4] shadow-[0_0_10px_rgba(251,229,164,0.9)] transition-all duration-700 ease-out"
                style={{
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  transform: `translate(${b.dx}px, ${b.dy}px)`,
                  opacity: 0.9,
                  transitionDelay: b.delay,
                }}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdvance}
          disabled={stage === 2}
          aria-label={ctaLabel}
          className={`group relative flex h-[265px] w-[220px] cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#E5BC64] disabled:cursor-default ${
            isShaking ? 'animate-gift-wiggle' : stage === 0 ? 'animate-gentle-float' : ''
          }`}
        >
          <svg
            viewBox="0 0 220 270"
            className="h-full w-full overflow-visible drop-shadow-[0_22px_38px_rgba(0,0,0,0.52)]"
          >
            <defs>
              <linearGradient id="bottleGlass" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#122B22" />
                <stop offset="35%" stopColor="#214D3D" />
                <stop offset="70%" stopColor="#143328" />
                <stop offset="100%" stopColor="#0C1E17" />
              </linearGradient>
              <linearGradient id="goldFoil" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#B98A37" />
                <stop offset="45%" stopColor="#F4D891" />
                <stop offset="100%" stopColor="#A87A2B" />
              </linearGradient>
            </defs>

            {/* Cast shadow */}
            <ellipse cx="110" cy="256" rx="54" ry="9" fill="rgba(4, 7, 16, 0.6)" />

            {/* Cork (launches upward on stage 2!) */}
            <g
              className="transition-all duration-700 ease-out"
              style={{
                transform:
                  stage === 0
                    ? 'translateY(0px) rotate(0deg)'
                    : stage === 1
                      ? 'translateY(-5px) rotate(-3deg)'
                      : 'translateY(-96px) translateX(22px) rotate(32deg)',
                opacity: stage === 2 ? 0 : 1,
                transformOrigin: '110px 44px',
              }}
            >
              <path
                d="M 98,38 C 98,27 122,27 122,38 L 120,56 L 100,56 Z"
                fill="#C7995B"
                stroke="#E8C68F"
                strokeWidth="1"
              />
              {/* Wire cage (visible in stage 0, fades when untwisted) */}
              <g
                className="transition-opacity duration-300"
                style={{ opacity: stage === 0 ? 0.92 : 0 }}
              >
                <ellipse
                  cx="110"
                  cy="34"
                  rx="11"
                  ry="4"
                  fill="none"
                  stroke="#F5D98E"
                  strokeWidth="1.4"
                />
                <line x1="101" y1="35" x2="100" y2="54" stroke="#E5BC64" strokeWidth="1.2" />
                <line x1="119" y1="35" x2="120" y2="54" stroke="#E5BC64" strokeWidth="1.2" />
                <line x1="99" y1="52" x2="121" y2="52" stroke="#F5D98E" strokeWidth="1.5" />
              </g>
            </g>

            {/* Golden effervescent spray beam when opened */}
            <g
              className="transition-all duration-500"
              style={{
                opacity: stage === 2 ? 0.95 : 0,
                transform: stage === 2 ? 'scaleY(1)' : 'scaleY(0.2)',
                transformOrigin: '110px 56px',
              }}
            >
              <path
                d="M 103,56 L 74,4 L 146,4 L 117,56 Z"
                fill="url(#goldFoil)"
                opacity="0.32"
              />
            </g>

            {/* Bottle Body & Shoulders */}
            <path
              d="M 97,56 L 123,56 L 126,108 C 142,122 148,140 148,162 L 148,244 C 148,250 143,254 137,254 L 83,254 C 77,254 72,250 72,244 L 72,162 C 72,140 78,122 94,108 Z"
              fill="url(#bottleGlass)"
              stroke="rgba(244, 218, 154, 0.22)"
              strokeWidth="1.2"
            />

            {/* Gilded Foil Neck */}
            <path
              d="M 97,56 L 123,56 L 126,105 L 94,105 Z"
              fill="url(#goldFoil)"
            />
            <rect x="93" y="102" width="34" height="6" rx="2" fill="#8C232A" />

            {/* Specular Glass Highlight */}
            <path
              d="M 84,154 C 84,142 88,132 95,123"
              fill="none"
              stroke="rgba(255, 250, 235, 0.34)"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <line
              x1="84"
              y1="164"
              x2="84"
              y2="236"
              stroke="rgba(255, 250, 235, 0.18)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Artisanal Cream Paper Millesimato Label */}
            <rect
              x="79"
              y="148"
              width="62"
              height="68"
              rx="4"
              fill="#F8F4EC"
              stroke="#DFC48A"
              strokeWidth="1.2"
            />
            <rect
              x="83"
              y="152"
              width="54"
              height="60"
              rx="2"
              fill="none"
              stroke="#C9AB6C"
              strokeWidth="0.7"
            />
            <text
              x="110"
              y="168"
              textAnchor="middle"
              fill="#7A6648"
              fontSize="7"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="1.2"
            >
              MILLESIMATO
            </text>
            <text
              x="110"
              y="189"
              textAnchor="middle"
              fill="#1E1A15"
              fontSize="17"
              fontFamily="Cormorant Garamond, serif"
              fontWeight="700"
            >
              2027
            </text>
            <line x1="94" y1="196" x2="126" y2="196" stroke="#C9AB6C" strokeWidth="0.8" />
            <text
              x="110"
              y="206"
              textAnchor="middle"
              fill="#7A6648"
              fontSize="6.5"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="0.8"
            >
              BUON ANNO
            </text>
          </svg>
        </button>
      </div>

      {/* Primary Action Button */}
      <button
        type="button"
        onClick={handleAdvance}
        disabled={stage === 2}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#D8A94E] px-7 py-2.5 text-sm font-semibold text-[#161108] shadow-[0_10px_28px_rgba(216,169,78,0.34)] transition-all duration-200 hover:bg-[#E7BD68] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7E0A3] disabled:opacity-65 whitespace-nowrap shrink-0"
      >
        {ctaLabel}
      </button>
    </div>
  );
}
