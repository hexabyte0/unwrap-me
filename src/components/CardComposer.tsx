import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Eye,
  Gift,
  Lightbulb,
  Share2,
  Snowflake,
  Sparkles,
  Wine,
} from 'lucide-react';
import {
  CardPalette,
  getRitualsForOccasion,
  GreetingCardData,
  PALETTE_META,
  RevealRitual,
  RITUAL_META,
  SNOW_META,
  SnowMode,
} from '../types/greeting';
import { trackEvent } from '../utils/analytics';
import { buildShareableUrl } from '../utils/urlCodec';

interface CardComposerProps {
  card: GreetingCardData;
  onChange: (next: GreetingCardData) => void;
  onPreview: () => void;
}

const PALETTE_OPTIONS: CardPalette[] = ['crimson', 'pine', 'midnight'];
const SNOW_OPTIONS: SnowMode[] = ['gentle', 'flurry', 'starlight'];

function getRitualIcon(ritualKey: RevealRitual) {
  switch (ritualKey) {
    case 'gift':
      return Gift;
    case 'lights':
      return Lightbulb;
    case 'globe':
      return Snowflake;
    case 'fireworks':
      return Sparkles;
    case 'toast':
      return Wine;
    case 'countdown':
      return Clock;
  }
}

export function CardComposer({ card, onChange, onPreview }: CardComposerProps) {
  const [copied, setCopied] = useState(false);

  const isNewYear = card.occasion === 'newyear';
  const ritualOptions = getRitualsForOccasion(card.occasion);
  const shareUrl = useMemo(() => buildShareableUrl(card), [card]);

  const updateField = <K extends keyof GreetingCardData>(
    key: K,
    value: GreetingCardData[K],
  ) => {
    onChange({ ...card, [key]: value });
  };

  const toggleRitual = (ritualKey: RevealRitual) => {
    const exists = card.rituals.includes(ritualKey);
    if (exists) {
      if (card.rituals.length <= 1) return;
      updateField(
        'rituals',
        card.rituals.filter((item) => item !== ritualKey),
      );
    } else {
      updateField('rituals', [...card.rituals, ritualKey]);
    }
  };

  const handleCopyLink = async () => {
    trackEvent('link_creato', {
      method: 'copy',
      occasion: card.occasion,
      rituals_count: card.rituals.length,
    });
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const whatsappHref = useMemo(() => {
    const label = isNewYear
      ? `Ho preparato un biglietto di Capodanno interattivo per te (${card.recipient || 'Buon 2027'}): aprilo qui ${shareUrl}`
      : `Ho preparato un regalo di Natale interattivo per te (${card.recipient || 'Buon Natale'}): aprilo qui ${shareUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(label)}`;
  }, [card.recipient, isNewYear, shareUrl]);

  const paletteMeta = PALETTE_META[card.palette];

  const surfacePanel = isNewYear
    ? 'border-[#E5BC64]/20 bg-[#11182E]/92'
    : 'border-[#E2C896]/18 bg-[#122620]/90';
  const inputBg = isNewYear
    ? 'border-[#E5BC64]/22 bg-[#0A1021]'
    : 'border-[#E2C896]/22 bg-[#0C1C17]';
  const activeOptionBg = isNewYear
    ? 'border-[#E5BC64] bg-[#1A2544] text-[#FFF9EE]'
    : 'border-[#E2B765] bg-[#1A352C] text-[#FFF9EE]';
  const inactiveOptionBg = isNewYear
    ? 'border-[#E5BC64]/18 bg-[#0C1326] text-[#CBD0DE] hover:border-[#E5BC64]/42 hover:text-[#FBF7EF]'
    : 'border-[#E2C896]/18 bg-[#0D1E19] text-[#CFC8BC] hover:border-[#E2C896]/40 hover:text-[#FBF7EF]';

  return (
    <section className="mx-auto w-full max-w-[1160px] px-4 pt-6 pb-16 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium tracking-[0.18em] text-[#E2C58A]/85 uppercase">
          {isNewYear ? 'Laboratorio Capodanno 2027' : 'Laboratorio auguri · Natale 2026'}
        </p>
        <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-[#FBF7EF] sm:text-5xl">
          {isNewYear
            ? 'Prepara il tuo biglietto di Capodanno'
            : 'Confeziona il tuo regalo di Natale'}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#CFC8BC]">
          {isNewYear
            ? 'Scrivi i tuoi auguri per il 2027, scegli una o più animazioni (fuochi d’artificio, brindisi o conto alla rovescia) e condividi subito il link.'
            : 'Scrivi il messaggio, scegli come il destinatario dovrà scoprirlo e ottieni subito un link pronto da inviare ad amici e familiari.'}
        </p>
      </div>

      {/* Balanced 2-Column Desktop Studio */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Composer Form */}
        <div className={`rounded-xl border p-6 sm:p-8 lg:col-span-7 ${surfacePanel}`}>
          <div className="space-y-6">
            {/* Recipient & Sender */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="card-recipient"
                  className="block text-sm font-medium text-[#EFE6D7]"
                >
                  {isNewYear ? 'Per chi sono gli auguri' : 'Per chi è il regalo'}
                </label>
                <input
                  id="card-recipient"
                  type="text"
                  maxLength={60}
                  value={card.recipient}
                  onChange={(e) => updateField('recipient', e.target.value)}
                  placeholder={isNewYear ? 'Es. Alla banda di sempre' : 'Es. Cara Zia Anna'}
                  className={`mt-2 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#FBF7EF] placeholder-[#8E8B80] transition-colors focus:border-[#E2B765] focus:outline-none ${inputBg}`}
                />
              </div>

              <div>
                <label
                  htmlFor="card-sender"
                  className="block text-sm font-medium text-[#EFE6D7]"
                >
                  La tua firma
                </label>
                <input
                  id="card-sender"
                  type="text"
                  maxLength={60}
                  value={card.sender}
                  onChange={(e) => updateField('sender', e.target.value)}
                  placeholder="Es. Con affetto, Marco"
                  className={`mt-2 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#FBF7EF] placeholder-[#8E8B80] transition-colors focus:border-[#E2B765] focus:outline-none ${inputBg}`}
                />
              </div>
            </div>

            {/* Headline */}
            <div>
              <label
                htmlFor="card-headline"
                className="block text-sm font-medium text-[#EFE6D7]"
              >
                Titolo sul biglietto
              </label>
              <input
                id="card-headline"
                type="text"
                maxLength={90}
                value={card.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                placeholder={
                  isNewYear
                    ? 'Es. Buon 2027 di scintille e giorni felici'
                    : 'Es. Buon Natale di luce e serenità'
                }
                className={`mt-2 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#FBF7EF] placeholder-[#8E8B80] transition-colors focus:border-[#E2B765] focus:outline-none ${inputBg}`}
              />
            </div>

            {/* Personal Message */}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <label
                  htmlFor="card-message"
                  className="block text-sm font-medium text-[#EFE6D7]"
                >
                  Messaggio di auguri
                </label>
                <span className="text-xs text-[#ABA395] tabular-nums">
                  {card.message.length}/550
                </span>
              </div>
              <textarea
                id="card-message"
                rows={4}
                maxLength={550}
                value={card.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder="Scrivi qui i tuoi auguri personalizzati…"
                className={`mt-2 block w-full resize-y rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed text-[#FBF7EF] placeholder-[#8E8B80] transition-colors focus:border-[#E2B765] focus:outline-none ${inputBg}`}
              />
            </div>

            {/* Optional Postscript */}
            <div>
              <label
                htmlFor="card-postscript"
                className="block text-sm font-medium text-[#EFE6D7]"
              >
                Nota finale o P.S.{' '}
                <span className="font-normal text-[#9F988C]">(facoltativo)</span>
              </label>
              <input
                id="card-postscript"
                type="text"
                maxLength={140}
                value={card.postscript}
                onChange={(e) => updateField('postscript', e.target.value)}
                placeholder={
                  isNewYear
                    ? 'Es. P.S. A mezzanotte esprimi un desiderio grande!'
                    : 'Es. P.S. Brindiamo insieme appena ci vediamo.'
                }
                className={`mt-2 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#FBF7EF] placeholder-[#8E8B80] transition-colors focus:border-[#E2B765] focus:outline-none ${inputBg}`}
              />
            </div>

            <div className="h-px w-full bg-[#E2C896]/14" />

            {/* Interactive Ritual Multi-Selector */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="block text-sm font-medium text-[#EFE6D7]">
                  Mini-azioni per scoprire gli auguri
                </span>
                <span className="text-xs text-[#ABA395] tabular-nums">
                  {card.rituals.length === 1
                    ? '1 azione scelta'
                    : `${card.rituals.length} azioni in sequenza`}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#ABA395]">
                Puoi selezionarne una o più: il destinatario le completerà nell’ordine scelto prima di aprire il biglietto.
              </p>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {ritualOptions.map((ritualKey) => {
                  const orderIndex = card.rituals.indexOf(ritualKey);
                  const active = orderIndex !== -1;
                  const meta = RITUAL_META[ritualKey];
                  const Icon = getRitualIcon(ritualKey);

                  return (
                    <button
                      key={ritualKey}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleRitual(ritualKey)}
                      className={`flex min-h-[44px] cursor-pointer flex-col items-start rounded-lg border px-4 py-3 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] ${
                        active ? activeOptionBg : inactiveOptionBg
                      }`}
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            active ? 'text-[#E2B765]' : 'text-[#9E988D]'
                          }`}
                          aria-hidden="true"
                        />
                        {active && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#E2B765] tabular-nums">
                            {card.rituals.length > 1 ? `${orderIndex + 1}°` : null}
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-sm font-semibold whitespace-nowrap">
                        {meta.title}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="mt-2.5 text-xs text-[#C7B99D]">
                {card.rituals.length === 1
                  ? RITUAL_META[card.rituals[0]]?.actionHint
                  : `Sequenza scelta: ${card.rituals
                      .map((r, idx) => `${idx + 1}. ${RITUAL_META[r].title}`)
                      .join(' · ')}`}
              </p>
            </div>

            {/* Wrapping Palette & Atmosphere Effect */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <span className="block text-sm font-medium text-[#EFE6D7]">
                  {isNewYear ? 'Sigillo e tonalità' : 'Carta regalo e sigillo'}
                </span>
                <div className="mt-2.5 space-y-2">
                  {PALETTE_OPTIONS.map((key) => {
                    const item = PALETTE_META[key];
                    const active = card.palette === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateField('palette', key)}
                        className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] ${
                          active ? activeOptionBg : inactiveOptionBg
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#FFF4DC]/35"
                            style={{ backgroundColor: item.swatch }}
                            aria-hidden="true"
                          />
                          <span className="font-medium whitespace-nowrap">{item.name}</span>
                        </span>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block text-sm font-medium text-[#EFE6D7]">
                  {isNewYear ? 'Scintille nel cielo' : 'Atmosfera di neve'}
                </span>
                <div className="mt-2.5 space-y-2">
                  {SNOW_OPTIONS.map((key) => {
                    const active = card.snowMode === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => updateField('snowMode', key)}
                        className={`flex min-h-[42px] w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] ${
                          active ? activeOptionBg : inactiveOptionBg
                        }`}
                      >
                        <span className="font-medium whitespace-nowrap">
                          {isNewYear ? SNOW_META[key].newYearLabel : SNOW_META[key].label}
                        </span>
                        {active && (
                          <Check className="h-4 w-4 shrink-0 text-[#E2B765]" aria-hidden="true" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Paper Card Preview & Instant Share Box */}
        <div className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
          {/* Miniature live stationery preview */}
          <div className="rounded-xl border border-[#DFD2BA]/70 bg-[#F8F4EC] p-6 text-[#221E19] shadow-[0_22px_50px_rgba(3,9,7,0.45)]">
            <div className="rounded-lg border border-[#D8CBB3] px-5 py-6 text-center">
              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-medium tracking-[0.16em] text-[#7A6B57] uppercase">
                <span>{isNewYear ? 'Capodanno 2027' : 'Natale 2026'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {card.rituals.map((r) => RITUAL_META[r].shortTitle).join(' + ')}
                </span>
              </div>

              <p className="mt-3 text-xs font-medium text-[#6C5D49]">
                Per {card.recipient || 'il tuo destinatario'}
              </p>

              <h2 className="mt-2 font-serif text-2xl leading-snug font-semibold text-[#1D1915]">
                {card.headline || (isNewYear ? 'Buon 2027' : 'Buon Natale')}
              </h2>

              <div className="mx-auto my-4 h-px w-14 bg-[#D1C1A5]" />

              <p className="line-clamp-5 font-serif text-base leading-relaxed text-[#322B24]">
                {card.message || 'Il tuo messaggio di auguri apparirà qui.'}
              </p>

              {card.postscript.trim().length > 0 && (
                <p className="mt-3 font-serif text-sm italic text-[#6A5C4B]">
                  {card.postscript}
                </p>
              )}

              <div className="mt-5 flex items-center justify-between border-t border-[#E4D9C5] pt-4 text-left">
                <span className="truncate font-serif text-lg font-semibold italic text-[#1E1A16]">
                  {card.sender || 'La tua firma'}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block h-6 w-6 shrink-0 rounded-full border border-[#FFF4DC]/30"
                  style={{ backgroundColor: paletteMeta.boxBase }}
                />
              </div>
            </div>
          </div>

          {/* Share & Preview Panel */}
          <div className={`rounded-xl border p-6 ${surfacePanel}`}>
            <h2 className="font-serif text-2xl font-semibold text-[#FBF7EF]">
              Pronto da inviare
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#CFC8BC]">
              Tutto il biglietto è racchiuso nel link qui sotto. Chi lo apre vivrà subito le animazioni scelte senza accedere ad alcun account.
            </p>

            {/* Read-only generated link box */}
            <div className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 ${inputBg}`}>
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Link personale del biglietto di auguri"
                onFocus={(e) => e.currentTarget.select()}
                onCopy={() =>
                  trackEvent('link_creato', {
                    method: 'manual_copy',
                    occasion: card.occasion,
                    rituals_count: card.rituals.length,
                  })
                }
                className="w-full truncate bg-transparent text-xs text-[#DFD5C4] focus:outline-none"
              />
            </div>

            {/* Action buttons */}
            <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyLink}
                className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                  isNewYear
                    ? 'bg-[#D8A94E] text-[#161108] shadow-[0_8px_22px_rgba(216,169,78,0.3)] hover:bg-[#E7BD68]'
                    : 'bg-[#B4232A] text-[#FFFBF4] shadow-[0_8px_22px_rgba(180,35,42,0.34)] hover:bg-[#C62B33]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Link copiato</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copia il link</span>
                  </>
                )}
              </button>

              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackEvent('link_creato', {
                    method: 'whatsapp',
                    occasion: card.occasion,
                    rituals_count: card.rituals.length,
                  })
                }
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-[#E2C896]/28 px-4 py-2.5 text-sm font-medium text-[#F5EFE4] transition-colors hover:border-[#E2C896]/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                  isNewYear ? 'bg-[#192342] hover:bg-[#223057]' : 'bg-[#18332A] hover:bg-[#204036]'
                }`}
              >
                <Share2 className="h-4 w-4 text-[#E2B765]" aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>

            <button
              type="button"
              onClick={onPreview}
              className={`mt-3 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E2C896]/22 bg-transparent px-4 py-2 text-sm font-medium text-[#EFE6D7] transition-colors hover:border-[#E2C896]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                isNewYear ? 'hover:bg-[#192342]' : 'hover:bg-[#173028]'
              }`}
            >
              <Eye className="h-4 w-4 text-[#D8C5A0]" aria-hidden="true" />
              <span>Prova come destinatario</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
