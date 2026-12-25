import { ArrowRight, PenLine } from 'lucide-react';
import {
  GreetingCardData,
  NEWYEAR_PRESET_CARDS,
  Occasion,
  PALETTE_META,
  PRESET_CARDS,
  RITUAL_META,
} from '../types/greeting';

interface PresetsGalleryProps {
  occasion: Occasion;
  onOpenPreset: (card: GreetingCardData) => void;
  onEditPreset: (card: GreetingCardData) => void;
}

export function PresetsGallery({
  occasion,
  onOpenPreset,
  onEditPreset,
}: PresetsGalleryProps) {
  const isNewYear = occasion === 'newyear';
  const items = isNewYear ? NEWYEAR_PRESET_CARDS : PRESET_CARDS;

  return (
    <section className="mx-auto w-full max-w-[1160px] px-4 pt-6 pb-16 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs font-medium tracking-[0.18em] text-[#D8C5A0]/80 uppercase">
          {isNewYear ? 'Ispirazioni per il 2027' : 'Ispirazioni natalizie'}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
          {isNewYear
            ? 'Biglietti di Capodanno pronti da provare'
            : 'Biglietti pronti da provare o personalizzare'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#CFC8BC]">
          {isNewYear
            ? 'Scegli un augurio per il nuovo anno tra fuochi d’artificio, brindisi e conto alla rovescia: puoi provarlo subito o personalizzarlo con le tue parole.'
            : 'Scegli un augurio per la famiglia, gli amici o una persona speciale: puoi provarne subito l’animazione interattiva oppure modificarlo con le tue parole.'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, idx) => {
          const palette = PALETTE_META[item.card.palette];
          const ritualSummary = item.card.rituals
            .map((r) => RITUAL_META[r].title)
            .join(' + ');

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-xl border p-6 transition-colors duration-200 sm:p-7 ${
                isNewYear
                  ? 'border-[#E5BC64]/20 bg-[#11182E]/90 hover:border-[#E5BC64]/42'
                  : 'border-[#E2C896]/18 bg-[#122620]/88 hover:border-[#E2C896]/38'
              }`}
            >
              <div>
                {/* Clean unboxed metadata with typographic separators */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#C7B99D]">
                  <span className="font-medium text-[#E2B765]">
                    0{idx + 1}. {item.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{ritualSummary}</span>
                  <span aria-hidden="true">·</span>
                  <span>{palette.name}</span>
                </div>

                <h2 className="mt-3 font-serif text-3xl font-semibold text-[#FBF7EF]">
                  {item.label}
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-[#CFC8BC]">
                  {item.summary}
                </p>

                {/* Excerpt quotation with subtle hairline divider */}
                <div className="mt-5 border-t border-[#E2C896]/14 pt-4">
                  <p className="font-serif text-lg leading-relaxed italic text-[#EBE2D2]">
                    “{item.card.headline}”
                  </p>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#AFA79A]">
                    {item.card.message}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPreset(item.card)}
                  className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                    isNewYear
                      ? 'bg-[#D8A94E] text-[#161108] hover:bg-[#E7BD68]'
                      : 'bg-[#B4232A] text-[#FFFBF4] hover:bg-[#C62B33]'
                  }`}
                >
                  <span>{isNewYear ? 'Apri gli auguri' : 'Apri il regalo'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onEditPreset(item.card)}
                  className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-[#E2C896]/25 bg-transparent px-4 py-2 text-sm font-medium text-[#EFE6D7] transition-colors hover:border-[#E2C896]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                    isNewYear ? 'hover:bg-[#192342]' : 'hover:bg-[#19332B]'
                  }`}
                >
                  <PenLine className="h-4 w-4 text-[#D8C5A0]" aria-hidden="true" />
                  <span>Personalizza</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
