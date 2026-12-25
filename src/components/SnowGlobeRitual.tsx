import { useState } from 'react';
import { GENERATED_ASSETS } from '../types/greeting';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface SnowGlobeRitualProps {
  recipient: string;
  onStepFeedback: () => void;
  onComplete: () => void;
}

const TOTAL_SHAKES = 3;

const INNER_FLAKES = Array.from({ length: 24 }, (_, idx) => ({
  id: idx,
  left: `${8 + ((idx * 37) % 84)}%`,
  delay: `${(idx * 0.14) % 2.1}s`,
  duration: `${1.8 + (idx % 4) * 0.45}s`,
  size: idx % 3 === 0 ? 5 : 3.5,
}));

export function SnowGlobeRitual({
  recipient,
  onStepFeedback,
  onComplete,
}: SnowGlobeRitualProps) {
  const [shakes, setShakes] = useState(0);
  const [isShaking, setIsShaking] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleShake = () => {
    if (shakes >= TOTAL_SHAKES || isShaking) return;
    const next = shakes + 1;
    setIsShaking(true);
    setShakes(next);
    onStepFeedback();

    if (next < TOTAL_SHAKES) {
      soundEngine.playGlobeShake();
      window.setTimeout(() => setIsShaking(false), 580);
    } else {
      soundEngine.playRevealFanfare();
      trackEvent('palla_neve_scossa');
      window.setTimeout(() => {
        setIsShaking(false);
        onComplete();
      }, 780);
    }
  };

  const progressText =
    shakes === 0
      ? 'Agita la sfera di vetro per risvegliare la neve (0/3)'
      : shakes < TOTAL_SHAKES
        ? `Ancora un tocco per illuminare il villaggio (${shakes}/${TOTAL_SHAKES})`
        : 'La neve danza · Ecco il tuo biglietto…';

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-[#D8C5A0]/80 uppercase">
        Sfera di neve d’inverno
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CFC8BC] tabular-nums">
        {progressText}
      </p>

      {/* Heirloom Glass Snow Globe */}
      <div className="relative mt-7 mb-7 flex flex-col items-center justify-center">
        {/* Warm glow aura increasing with shakes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(circle at 50% 44%, rgba(235, 194, 114, 0.34) 0%, rgba(235, 194, 114, 0.08) 52%, transparent 74%)',
            opacity: 0.25 + (shakes / TOTAL_SHAKES) * 0.75,
          }}
        />

        <button
          type="button"
          onClick={handleShake}
          disabled={shakes >= TOTAL_SHAKES}
          aria-label="Agita la sfera di neve"
          className={`group relative flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#E2B765] disabled:cursor-default ${
            isShaking ? 'animate-globe-shake' : ''
          }`}
        >
          {/* Crystal glass sphere */}
          <div className="relative h-[228px] w-[228px] overflow-hidden rounded-full border border-[#F5E6C8]/35 bg-[#102620] shadow-[0_24px_45px_rgba(0,0,0,0.52),inset_0_0_26px_rgba(255,246,225,0.22)] sm:h-[246px] sm:w-[246px]">
            {!imgError ? (
              <img
                src={GENERATED_ASSETS.snowGlobeCottage}
                alt="Villaggio alpino innevato dentro la sfera di cristallo"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full scale-[1.14] object-cover transition-transform duration-700 group-hover:scale-[1.18]"
                style={{
                  filter: `brightness(${0.86 + shakes * 0.09}) saturate(${0.95 + shakes * 0.08})`,
                }}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-[#153129] to-[#0B1C17] p-6 text-center font-serif text-xl text-[#E9D7B3]">
                Villaggio sotto la neve
              </div>
            )}

            {/* Swirling inner snowflakes activated as you shake */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500"
              style={{ opacity: shakes === 0 ? 0.28 : Math.min(1, 0.45 + shakes * 0.22) }}
            >
              {INNER_FLAKES.map((flake) => (
                <span
                  key={flake.id}
                  className="absolute top-0 rounded-full bg-[#FFFDF7] shadow-[0_0_6px_rgba(255,250,235,0.85)]"
                  style={{
                    left: flake.left,
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    animation: `inner-swirl ${shakes >= 2 ? '1.3s' : flake.duration} linear ${flake.delay} infinite`,
                  }}
                />
              ))}
            </div>

            {/* Curved glass specular reflection */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 28% 22%, rgba(255, 255, 255, 0.34) 0%, rgba(255, 255, 255, 0.08) 26%, transparent 52%), radial-gradient(circle at 74% 82%, rgba(236, 198, 120, 0.18) 0%, transparent 45%)',
              }}
            />
          </div>

          {/* Turned walnut wooden base with engraved brass nameplate */}
          <div className="-mt-4 flex w-[186px] flex-col items-center rounded-b-[14px] rounded-t-[6px] border border-[#C7A262]/30 bg-gradient-to-b from-[#472B1B] via-[#341E12] to-[#23130B] px-4 pt-3 pb-3.5 shadow-[0_14px_26px_rgba(0,0,0,0.5)]">
            <div className="w-full rounded-[3px] border border-[#E2B765]/45 bg-gradient-to-b from-[#D7AE5E] to-[#A67C35] px-2.5 py-1 text-center shadow-inner">
              <span className="block truncate font-serif text-xs font-bold tracking-wide text-[#1D1307]">
                {recipient}
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* Primary Shake CTA */}
      <button
        type="button"
        onClick={handleShake}
        disabled={shakes >= TOTAL_SHAKES}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#B4232A] px-7 py-2.5 text-sm font-semibold text-[#FFFBF4] shadow-[0_10px_28px_rgba(180,35,42,0.36)] transition-all duration-200 hover:bg-[#C62B33] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E2B765] disabled:opacity-65 whitespace-nowrap shrink-0 tabular-nums"
      >
        {shakes >= TOTAL_SHAKES
          ? 'Svelando gli auguri…'
          : `Agita la sfera (${shakes}/${TOTAL_SHAKES})`}
      </button>
    </div>
  );
}
