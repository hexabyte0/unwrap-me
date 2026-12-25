import { useEffect, useRef, useState } from 'react';
import { trackEvent } from '../utils/analytics';
import { soundEngine } from '../utils/soundEngine';

interface CountdownRitualProps {
  recipient: string;
  onStepFeedback: () => void;
  onComplete: () => void;
}

export function CountdownRitual({
  recipient,
  onStepFeedback,
  onComplete,
}: CountdownRitualProps) {
  // 3 -> 2 -> 1 -> 0 (00:00 Midnight!)
  const [secondsLeft, setSecondsLeft] = useState<number>(3);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleStartCountdown = () => {
    if (isRunning) return;
    setIsRunning(true);
    trackEvent('conto_rovescia_avviato');

    // Tick 3 -> 2 -> 1 -> 0 (Midnight)
    soundEngine.playClockChime(false);

    const t1 = window.setTimeout(() => {
      setSecondsLeft(2);
      soundEngine.playClockChime(false);
    }, 750);

    const t2 = window.setTimeout(() => {
      setSecondsLeft(1);
      soundEngine.playClockChime(false);
    }, 1500);

    const t3 = window.setTimeout(() => {
      setSecondsLeft(0);
      soundEngine.playClockChime(true);
      onStepFeedback();
    }, 2250);

    const t4 = window.setTimeout(() => {
      onComplete();
    }, 3150);

    timersRef.current.push(t1, t2, t3, t4);
  };

  const isMidnight = secondsLeft === 0;
  // Second hand angle: -18deg (57s), -12deg (58s), -6deg (59s), 0deg (00s)
  const secondHandAngle = -secondsLeft * 6;
  const minuteHandAngle = -secondsLeft * 0.4;

  const formattedTime = isMidnight
    ? '00:00:00'
    : `23:59:${String(60 - secondsLeft).padStart(2, '0')}`;

  return (
    <div className="flex flex-col items-center justify-center py-4 text-center">
      <p className="text-xs font-medium tracking-[0.2em] text-[#E6C57B]/85 uppercase">
        Conto alla rovescia di mezzanotte
      </p>
      <h1 className="mt-2 max-w-xl font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
        {recipient}
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-[#CBD0DE]">
        {isMidnight
          ? 'Mezzanotte! Buon 2027 · Ecco il tuo biglietto…'
          : isRunning
            ? 'Mancano pochi istanti al nuovo anno…'
            : 'Tocca l’orologio per far scoccare la mezzanotte e scoprire gli auguri'}
      </p>

      {/* Heirloom Art Deco Midnight Clock */}
      <div className="relative mt-7 mb-7 flex items-center justify-center">
        {/* Golden starburst halo at midnight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 rounded-full transition-all duration-700"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(235, 194, 108, 0.42) 0%, rgba(235, 194, 108, 0.1) 50%, transparent 72%)',
            opacity: isMidnight ? 1 : isRunning ? 0.55 : 0.25,
            transform: isMidnight ? 'scale(1.2)' : 'scale(1)',
          }}
        />

        <button
          type="button"
          onClick={handleStartCountdown}
          disabled={isRunning}
          aria-label="Avvia il conto alla rovescia di mezzanotte"
          className="group relative flex h-[236px] w-[236px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#E5BC64] disabled:cursor-default sm:h-[252px] sm:w-[252px]"
        >
          <svg
            viewBox="0 0 240 240"
            className="h-full w-full drop-shadow-[0_24px_42px_rgba(2,6,18,0.62)]"
          >
            <defs>
              <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#F5DC96" />
                <stop offset="50%" stopColor="#C4943E" />
                <stop offset="100%" stopColor="#8E6520" />
              </linearGradient>
              <radialGradient id="clockDial" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#1A2647" />
                <stop offset="100%" stopColor="#0C1327" />
              </radialGradient>
            </defs>

            {/* Outer brass bezel */}
            <circle cx="120" cy="120" r="114" fill="url(#brassRim)" />
            <circle cx="120" cy="120" r="106" fill="url(#clockDial)" />
            <circle
              cx="120"
              cy="120"
              r="98"
              fill="none"
              stroke="rgba(229, 188, 100, 0.35)"
              strokeWidth="1"
            />

            {/* 12 Art Deco hour ticks */}
            {Array.from({ length: 12 }, (_, idx) => {
              const angle = idx * 30;
              const isMajor = idx % 3 === 0;
              return (
                <line
                  key={idx}
                  x1="120"
                  y1={isMajor ? 26 : 29}
                  x2="120"
                  y2={isMajor ? 40 : 36}
                  stroke={isMajor ? '#F5DC96' : 'rgba(229, 188, 100, 0.55)'}
                  strokeWidth={isMajor ? 2.4 : 1.3}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 120 120)`}
                />
              );
            })}

            {/* XII Marker */}
            <text
              x="120"
              y="58"
              textAnchor="middle"
              fill={isMidnight ? '#FFF7DB' : '#E5BC64'}
              fontSize="16"
              fontFamily="Cormorant Garamond, serif"
              fontWeight="700"
              letterSpacing="1"
            >
              XII
            </text>

            {/* Digital tabular readout inside lower dial */}
            <text
              x="120"
              y="174"
              textAnchor="middle"
              fill={isMidnight ? '#FBE39E' : '#DCE1EE'}
              fontSize="15"
              fontFamily="Plus Jakarta Sans, sans-serif"
              fontWeight="600"
              letterSpacing="1.5"
              style={{ fontVariantNumeric: 'tabular-nums' }}
            >
              {isMidnight ? 'BUON 2027' : formattedTime}
            </text>

            {/* Hour hand approaching 12 */}
            <line
              x1="120"
              y1="120"
              x2="120"
              y2="72"
              stroke="#F3D68A"
              strokeWidth="4"
              strokeLinecap="round"
              style={{
                transform: `rotate(${minuteHandAngle * 0.5}deg)`,
                transformOrigin: '120px 120px',
                transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            {/* Minute hand approaching 12 */}
            <line
              x1="120"
              y1="120"
              x2="120"
              y2="52"
              stroke="#FFF3D1"
              strokeWidth="2.8"
              strokeLinecap="round"
              style={{
                transform: `rotate(${minuteHandAngle}deg)`,
                transformOrigin: '120px 120px',
                transition: 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            {/* Slender crimson/gold second hand ticking to 12 */}
            <line
              x1="120"
              y1="134"
              x2="120"
              y2="42"
              stroke={isMidnight ? '#FCE29B' : '#E06B58'}
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{
                transform: `rotate(${secondHandAngle}deg)`,
                transformOrigin: '120px 120px',
                transition: 'transform 0.38s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />

            {/* Brass center pin */}
            <circle cx="120" cy="120" r="5.5" fill="#F5DC96" stroke="#1A2647" strokeWidth="1.5" />
          </svg>
        </button>
      </div>

      {/* Primary Countdown Button */}
      <button
        type="button"
        onClick={handleStartCountdown}
        disabled={isRunning}
        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#D8A94E] px-7 py-2.5 text-sm font-semibold text-[#161108] shadow-[0_10px_28px_rgba(216,169,78,0.34)] transition-all duration-200 hover:bg-[#E7BD68] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F7E0A3] disabled:opacity-75 whitespace-nowrap shrink-0 tabular-nums"
      >
        {isMidnight
          ? 'Buon 2027…'
          : isRunning
            ? `−${secondsLeft}…`
            : 'Avvia il conto alla rovescia'}
      </button>
    </div>
  );
}
