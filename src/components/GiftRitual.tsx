import { useState } from 'react';
import { CardPalette, PALETTE_META } from '../types/greeting';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface GiftRitualProps {
  recipient: string;
  palette: CardPalette;
  onStepFeedback: () => void;
  onComplete: () => void;
}

export function GiftRitual({
  recipient,
  palette,
  onStepFeedback,
  onComplete,
}: GiftRitualProps) {
  // 0 = wrapped with bow, 1 = bow untied & ready to lift lid, 2 = lid lifted (opening)
  const [stage, setStage] = useState<0 | 1 | 2>(0);
  const [isWiggling, setIsWiggling] = useState(false);

  const colors = PALETTE_META[palette];

  const handleAdvance = () => {
    if (stage === 0) {
      soundEngine.playRibbonUntie();
      setIsWiggling(true);
      setStage(1);
      onStepFeedback();
      window.setTimeout(() => setIsWiggling(false), 550);
    } else if (stage === 1) {
      soundEngine.playRevealFanfare();
      setStage(2);
      trackEvent('regalo_aperto');
      onStepFeedback();
      window.setTimeout(() => {
        onComplete();
      }, 680);
    }
  };

  const stepLabel =
    stage === 0
      ? 'Passo 1 di 2 · Tocca il pacco per sciogliere il fiocco'
      : stage === 1
        ? 'Passo 2 di 2 · Solleva il coperchio per leggere gli auguri'
        : 'Apertura del biglietto in corso…';

  const ctaLabel =
    stage === 0
      ? 'Sciogli il fiocco'
      : stage === 1
        ? 'Solleva il coperchio'
        : 'Ecco i tuoi auguri…';

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      {/* Quiet recipient header */}
      <p className="text-xs font-medium tracking-[0.2em] text-[#D8C5A0]/80 uppercase">
        Un pensiero natalizio per te
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CFC8BC]">
        {stepLabel}
      </p>

      {/* Interactive Crafted Gift Box Stage */}
      <div className="relative mt-9 mb-8 flex h-[280px] w-full max-w-[360px] items-center justify-center sm:h-[300px]">
        {/* Warm golden radiance emerging when box is untied or opening */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-all duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, rgba(236, 193, 108, 0.36) 0%, rgba(236, 193, 108, 0.08) 48%, transparent 72%)',
            opacity: stage === 0 ? 0.32 : stage === 1 ? 0.65 : 1,
            transform: stage === 2 ? 'scale(1.25)' : 'scale(1)',
          }}
        />

        <button
          type="button"
          onClick={handleAdvance}
          disabled={stage === 2}
          aria-label={ctaLabel}
          className={`group relative flex h-[250px] w-[260px] cursor-pointer items-end justify-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#E2B765] disabled:cursor-default ${
            isWiggling ? 'animate-gift-wiggle' : stage === 0 ? 'animate-gentle-float' : ''
          }`}
        >
          <svg
            viewBox="0 0 280 270"
            className="h-full w-full overflow-visible drop-shadow-[0_24px_38px_rgba(0,0,0,0.48)]"
          >
            <defs>
              <linearGradient id="boxBodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={colors.boxLid} />
                <stop offset="65%" stopColor={colors.boxBase} />
                <stop offset="100%" stopColor={colors.boxShadow} />
              </linearGradient>
              <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={colors.ribbon} />
                <stop offset="50%" stopColor={colors.ribbonHighlight} />
                <stop offset="100%" stopColor={colors.ribbon} />
              </linearGradient>
              <radialGradient id="insideLight" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFF7DC" stopOpacity="1" />
                <stop offset="65%" stopColor="#E9BE6A" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#E9BE6A" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle cast shadow on snow surface */}
            <ellipse
              cx="140"
              cy="252"
              rx="104"
              ry="13"
              fill="rgba(4, 11, 9, 0.55)"
            />

            {/* Golden inner light beam when lid starts lifting */}
            <g
              className="transition-all duration-700"
              style={{
                opacity: stage === 0 ? 0 : stage === 1 ? 0.45 : 1,
                transform: stage === 2 ? 'translateY(-16px) scaleY(1.25)' : 'translateY(0px)',
                transformOrigin: '140px 110px',
              }}
            >
              <polygon
                points="62,112 218,112 248,18 32,18"
                fill="url(#insideLight)"
              />
            </g>

            {/* Peeking letterpress card corner inside the box */}
            <g
              className="transition-all duration-700"
              style={{
                opacity: stage === 2 ? 1 : 0,
                transform: stage === 2 ? 'translateY(-44px)' : 'translateY(20px)',
              }}
            >
              <rect
                x="76"
                y="92"
                width="128"
                height="96"
                rx="4"
                fill="#F8F4EC"
                stroke="#DFC99B"
                strokeWidth="1.5"
              />
              <line x1="98" y1="118" x2="182" y2="118" stroke="#C5B293" strokeWidth="1.5" />
              <line x1="108" y1="132" x2="172" y2="132" stroke="#D5C7AE" strokeWidth="1.2" />
            </g>

            {/* Gift Box Base */}
            <rect
              x="46"
              y="114"
              width="188"
              height="132"
              rx="6"
              fill="url(#boxBodyGrad)"
              stroke="rgba(255, 244, 218, 0.14)"
              strokeWidth="1"
            />

            {/* Subtle woven paper stripes on box base */}
            <g opacity="0.11" stroke="#FFF7E2" strokeWidth="1">
              <line x1="74" y1="115" x2="74" y2="245" />
              <line x1="102" y1="115" x2="102" y2="245" />
              <line x1="178" y1="115" x2="178" y2="245" />
              <line x1="206" y1="115" x2="206" y2="245" />
            </g>

            {/* Vertical satin ribbon on base */}
            <rect
              x="123"
              y="114"
              width="34"
              height="132"
              fill="url(#ribbonGrad)"
              className="transition-opacity duration-500"
              style={{ opacity: stage === 2 ? 0.35 : 0.96 }}
            />

            {/* Attached paper gift tag */}
            <g
              transform="translate(182, 134) rotate(8)"
              className="transition-transform duration-500 group-hover:rotate-[4deg]"
            >
              <line x1="0" y1="-16" x2="10" y2="4" stroke="#E2B765" strokeWidth="1.4" />
              <rect
                x="0"
                y="4"
                width="68"
                height="40"
                rx="4"
                fill="#F7F2E6"
                stroke="#D4BE94"
                strokeWidth="1"
              />
              <circle cx="10" cy="14" r="2.6" fill="#0B1A16" opacity="0.55" />
              <text
                x="38"
                y="21"
                textAnchor="middle"
                fill="#6C5D49"
                fontSize="8.5"
                fontFamily="Plus Jakarta Sans, sans-serif"
                letterSpacing="0.8"
              >
                PER TE
              </text>
              <text
                x="38"
                y="34"
                textAnchor="middle"
                fill="#221D18"
                fontSize="10.5"
                fontFamily="Cormorant Garamond, serif"
                fontWeight="700"
              >
                {recipient.length > 12 ? `${recipient.slice(0, 11)}…` : recipient}
              </text>
            </g>

            {/* Box Lid (lifts smoothly in stage 2, hovers subtly in stage 1) */}
            <g
              className="transition-all duration-700 ease-out"
              style={{
                transform:
                  stage === 0
                    ? 'translateY(0px) rotate(0deg)'
                    : stage === 1
                      ? 'translateY(-7px) rotate(-1.5deg)'
                      : 'translateY(-86px) translateX(26px) rotate(18deg)',
                opacity: stage === 2 ? 0 : 1,
                transformOrigin: '140px 104px',
              }}
            >
              {/* Lid cast shadow */}
              <rect x="46" y="114" width="188" height="8" fill="rgba(0,0,0,0.22)" />
              {/* Lid body */}
              <rect
                x="36"
                y="84"
                width="208"
                height="34"
                rx="5"
                fill={colors.boxLid}
                stroke="rgba(255, 244, 218, 0.2)"
                strokeWidth="1"
              />
              {/* Satin ribbon across lid */}
              <rect x="123" y="84" width="34" height="34" fill="url(#ribbonGrad)" />

              {/* Sculpted Bow (unties & floats away in stage 1+) */}
              <g
                className="transition-all duration-500 ease-out"
                style={{
                  opacity: stage === 0 ? 1 : 0,
                  transform:
                    stage === 0
                      ? 'translateY(0px) scale(1)'
                      : 'translateY(-24px) scale(1.18)',
                  transformOrigin: '140px 80px',
                }}
              >
                {/* Left bow loop */}
                <path
                  d="M 138,83 C 110,48 70,56 80,79 C 86,93 118,88 138,84 Z"
                  fill={colors.ribbon}
                  stroke={colors.ribbonHighlight}
                  strokeWidth="1.2"
                />
                {/* Right bow loop */}
                <path
                  d="M 142,83 C 170,48 210,56 200,79 C 194,93 162,88 142,84 Z"
                  fill={colors.ribbon}
                  stroke={colors.ribbonHighlight}
                  strokeWidth="1.2"
                />
                {/* Inner fold highlights */}
                <path
                  d="M 134,82 C 114,62 92,66 94,76"
                  fill="none"
                  stroke={colors.ribbonHighlight}
                  strokeWidth="1.5"
                  opacity="0.7"
                />
                <path
                  d="M 146,82 C 166,62 188,66 186,76"
                  fill="none"
                  stroke={colors.ribbonHighlight}
                  strokeWidth="1.5"
                  opacity="0.7"
                />
                {/* Ribbon tails */}
                <path
                  d="M 133,85 L 106,112 L 116,115 L 138,90 Z"
                  fill={colors.ribbon}
                />
                <path
                  d="M 147,85 L 174,112 L 164,115 L 142,90 Z"
                  fill={colors.ribbon}
                />
                {/* Center knot */}
                <rect
                  x="130"
                  y="73"
                  width="20"
                  height="16"
                  rx="6"
                  fill={colors.ribbonHighlight}
                  stroke={colors.ribbon}
                  strokeWidth="1.2"
                />
              </g>
            </g>
          </svg>
        </button>
      </div>

      {/* Primary single-line action button */}
      <button
        type="button"
        onClick={handleAdvance}
        disabled={stage === 2}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#B4232A] px-7 py-2.5 text-sm font-semibold text-[#FFFBF4] shadow-[0_10px_28px_rgba(180,35,42,0.38)] transition-all duration-200 hover:bg-[#C62B33] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E2B765] disabled:opacity-65 whitespace-nowrap shrink-0"
      >
        {ctaLabel}
      </button>
    </div>
  );
}
