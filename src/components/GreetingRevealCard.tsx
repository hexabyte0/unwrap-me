import { useState } from 'react';
import { RotateCcw, PenLine } from 'lucide-react';
import {
  GENERATED_ASSETS,
  GreetingCardData,
  PALETTE_META,
} from '../types/greeting';

interface GreetingRevealCardProps {
  card: GreetingCardData;
  onReplay: () => void;
  onCreateOwn: () => void;
  primaryCtaLabel?: string;
}

export function GreetingRevealCard({
  card,
  onReplay,
  onCreateOwn,
  primaryCtaLabel,
}: GreetingRevealCardProps) {
  const [hollyError, setHollyError] = useState(false);
  const palette = PALETTE_META[card.palette];
  const isNewYear = card.occasion === 'newyear';

  const senderInitial = (
    card.sender
      .replace(
        /^(con affetto,?|un abbraccio,?|da parte di|sempre con te,?|con tutto il mio affetto,?|un caro saluto,?|con tutto il bene,?|pronto al brindisi,?|sempre al tuo fianco,?|un cordiale saluto,?)\s*/i,
        '',
      )
      .trim()[0] ||
    card.sender.trim()[0] ||
    (isNewYear ? 'A' : 'N')
  ).toUpperCase();

  return (
    <div className="animate-card-emerge mx-auto w-full max-w-[700px] py-2">
      {/* Artisanal Italian cotton-paper letterpress card */}
      <article className="relative overflow-hidden rounded-xl border border-[#DFD2BA]/70 bg-[#F8F4EC] text-[#221E19] shadow-[0_32px_70px_rgba(3,9,7,0.58)]">
        {/* Inner fine double border frame */}
        <div className="m-3 rounded-lg border border-[#D8CBB3]/85 px-6 pt-6 pb-8 sm:m-4 sm:px-12 sm:pt-8 sm:pb-11">
          {/* Header Engraving: Botanical Holly (Natale) or Art Deco Starburst (Capodanno) */}
          <div className="mx-auto mb-5 max-w-[440px] overflow-hidden">
            {isNewYear ? (
              <svg
                viewBox="0 0 420 112"
                aria-hidden="true"
                className="mx-auto h-auto w-full max-w-[380px]"
              >
                {/* Delicate Art Deco golden starbursts & laurel arcs on cotton paper */}
                <g stroke="#B89042" fill="none" strokeLinecap="round">
                  {/* Center starburst */}
                  <g transform="translate(210, 54)">
                    <circle cx="0" cy="0" r="3.2" fill="#B89042" />
                    {Array.from({ length: 16 }, (_, idx) => {
                      const angle = idx * 22.5;
                      const len = idx % 2 === 0 ? 34 : 20;
                      return (
                        <line
                          key={idx}
                          x1="0"
                          y1="-7"
                          x2="0"
                          y2={-len}
                          strokeWidth={idx % 2 === 0 ? 1.25 : 0.85}
                          transform={`rotate(${angle})`}
                        />
                      );
                    })}
                  </g>

                  {/* Left secondary starburst */}
                  <g transform="translate(116, 62)">
                    <circle cx="0" cy="0" r="2.2" fill="#B89042" />
                    {Array.from({ length: 12 }, (_, idx) => {
                      const angle = idx * 30;
                      const len = idx % 2 === 0 ? 22 : 13;
                      return (
                        <line
                          key={idx}
                          x1="0"
                          y1="-5"
                          x2="0"
                          y2={-len}
                          strokeWidth={idx % 2 === 0 ? 1.05 : 0.75}
                          transform={`rotate(${angle})`}
                        />
                      );
                    })}
                  </g>

                  {/* Right secondary starburst */}
                  <g transform="translate(304, 62)">
                    <circle cx="0" cy="0" r="2.2" fill="#B89042" />
                    {Array.from({ length: 12 }, (_, idx) => {
                      const angle = idx * 30;
                      const len = idx % 2 === 0 ? 22 : 13;
                      return (
                        <line
                          key={idx}
                          x1="0"
                          y1="-5"
                          x2="0"
                          y2={-len}
                          strokeWidth={idx % 2 === 0 ? 1.05 : 0.75}
                          transform={`rotate(${angle})`}
                        />
                      );
                    })}
                  </g>

                  {/* Symmetrical fine laurel arcs */}
                  <path d="M 38,84 Q 76,56 102,86" strokeWidth="1" opacity="0.72" />
                  <path d="M 382,84 Q 344,56 318,86" strokeWidth="1" opacity="0.72" />
                  <path d="M 146,84 Q 210,104 274,84" strokeWidth="0.9" opacity="0.58" />
                </g>

                {/* Crisp diamond celestial sparkles */}
                <g fill="#B89042" opacity="0.85">
                  <path d="M 164,34 L 166,39 L 171,41 L 166,43 L 164,48 L 162,43 L 157,41 L 162,39 Z" />
                  <path d="M 256,34 L 258,39 L 263,41 L 258,43 L 256,48 L 254,43 L 249,41 L 254,39 Z" />
                  <circle cx="72" cy="46" r="1.8" />
                  <circle cx="348" cy="46" r="1.8" />
                </g>
              </svg>
            ) : !hollyError ? (
              <div className="relative aspect-[16/6.2] w-full overflow-hidden">
                <img
                  src={GENERATED_ASSETS.botanicalHolly}
                  alt="Ramoscelli di pino, bacche di agrifoglio e nastro dorato"
                  referrerPolicy="no-referrer"
                  onError={() => setHollyError(true)}
                  className="h-full w-full scale-[1.18] object-cover object-[50%_26%] mix-blend-multiply"
                />
              </div>
            ) : (
              <div className="flex items-center justify-center py-3">
                <span className="h-px w-16 bg-[#C7B492]" />
                <span className="mx-4 font-serif text-lg italic text-[#8D734C]">✦</span>
                <span className="h-px w-16 bg-[#C7B492]" />
              </div>
            )}
          </div>

          {/* Quiet unboxed editorial metadata */}
          <div className="flex flex-wrap items-center justify-center gap-2 text-center text-xs font-medium tracking-[0.16em] text-[#7A6B57] uppercase">
            <span>{isNewYear ? 'Capodanno 2027' : 'Natale 2026'}</span>
            <span aria-hidden="true">·</span>
            <span>Per {card.recipient}</span>
          </div>

          {/* Balanced editorial display headline */}
          <h1 className="mx-auto mt-4 max-w-[20ch] text-center font-serif text-3xl leading-[1.14] font-semibold text-[#1D1915] sm:text-5xl">
            {card.headline}
          </h1>

          {/* Fine hairline divider */}
          <div
            aria-hidden="true"
            className="mx-auto my-6 h-px w-20 bg-[#D1C1A5]"
          />

          {/* Heartfelt letterpress prose */}
          <div className="mx-auto max-w-[54ch] space-y-4 text-center font-serif text-xl leading-[1.68] text-[#2D2721] sm:text-[1.35rem]">
            {card.message
              .split(/\n+/)
              .filter((p) => p.trim().length > 0)
              .map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
          </div>

          {/* Optional postscript */}
          {card.postscript.trim().length > 0 && (
            <p className="mx-auto mt-6 max-w-[52ch] text-center font-serif text-lg italic text-[#665948]">
              {card.postscript}
            </p>
          )}

          {/* Signature & Embossed Wax Seal */}
          <div className="mt-9 flex flex-col items-center justify-center gap-4 border-t border-[#E4D9C5] pt-7 sm:flex-row sm:justify-between">
            <div className="text-center sm:text-left">
              <p className="text-xs tracking-[0.14em] text-[#847561] uppercase">
                {isNewYear ? 'Con i migliori auguri per il nuovo anno' : 'Con gli auguri più cari'}
              </p>
              <p className="mt-1 font-serif text-2xl font-semibold italic text-[#1E1A16]">
                {card.sender}
              </p>
            </div>

            {/* Wax seal crafted with chosen card palette */}
            <div
              aria-hidden="true"
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full shadow-[inset_0_2px_6px_rgba(255,255,255,0.28),0_6px_14px_rgba(28,16,12,0.24)]"
              style={{
                background: `radial-gradient(circle at 32% 30%, ${palette.boxLid}, ${palette.boxShadow})`,
                border: '2px solid rgba(255, 240, 210, 0.25)',
              }}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F7E5C0]/35 font-serif text-xl font-bold text-[#FBF3E2]">
                {senderInitial}
              </span>
            </div>
          </div>
        </div>
      </article>

      {/* Clean functional action bar below the card */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReplay}
          className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#E2C896]/25 px-4 py-2 text-sm font-medium text-[#F4ECE0] transition-colors hover:border-[#E2C896]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
            isNewYear ? 'bg-[#12192E]/90 hover:bg-[#192340]' : 'bg-[#122620]/90 hover:bg-[#19332B]'
          }`}
        >
          <RotateCcw className="h-4 w-4 text-[#D8C5A0]" aria-hidden="true" />
          <span>Rivedi l’apertura</span>
        </button>

        <button
          type="button"
          onClick={onCreateOwn}
          className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg px-5 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
            isNewYear
              ? 'bg-[#D8A94E] text-[#161108] shadow-[0_8px_22px_rgba(216,169,78,0.3)] hover:bg-[#E7BD68]'
              : 'bg-[#B4232A] text-[#FFFBF4] shadow-[0_8px_22px_rgba(180,35,42,0.34)] hover:bg-[#C62B33]'
          }`}
        >
          <PenLine className="h-4 w-4" aria-hidden="true" />
          <span>
            {primaryCtaLabel ??
              (isNewYear ? 'Rispondi con un augurio' : 'Rispondi con un regalo')}
          </span>
        </button>
      </div>
    </div>
  );
}
