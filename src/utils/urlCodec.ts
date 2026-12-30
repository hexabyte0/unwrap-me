import {
  ALL_RITUALS,
  CardPalette,
  DEFAULT_CARD,
  DEFAULT_NEWYEAR_CARD,
  GreetingCardData,
  Occasion,
  RevealRitual,
  SnowMode,
} from '../types/greeting';

interface CompactPayload {
  o?: 'ny'; // occasion ('ny' = newyear, omitted = christmas)
  r?: string; // recipient
  s?: string; // sender
  h?: string; // headline
  m?: string; // message
  p?: string; // postscript
  t?: RevealRitual | RevealRitual[]; // ritual(s)
  c?: CardPalette; // palette
  n?: SnowMode; // snowMode
}

const VALID_PALETTES: CardPalette[] = ['crimson', 'pine', 'midnight'];
const VALID_SNOW: SnowMode[] = ['gentle', 'flurry', 'starlight'];

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeCardData(card: GreetingCardData): string {
  const fallback = card.occasion === 'newyear' ? DEFAULT_NEWYEAR_CARD : DEFAULT_CARD;
  const cleanRituals = card.rituals.filter((item, idx, arr) => {
    return ALL_RITUALS.includes(item) && arr.indexOf(item) === idx;
  });
  const finalRituals = cleanRituals.length > 0 ? cleanRituals : fallback.rituals;

  const payload: CompactPayload = {
    ...(card.occasion === 'newyear' ? { o: 'ny' as const } : {}),
    r: card.recipient.trim(),
    s: card.sender.trim(),
    h: card.headline.trim(),
    m: card.message.trim(),
    p: card.postscript.trim(),
    t: finalRituals.length === 1 ? finalRituals[0] : finalRituals,
    c: card.palette,
    n: card.snowMode,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodeCardData(encoded: string): GreetingCardData | null {
  try {
    const json = fromBase64Url(encoded.trim());
    const parsed = JSON.parse(json) as CompactPayload;
    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    const occasion: Occasion = parsed.o === 'ny' ? 'newyear' : 'christmas';
    const fallback = occasion === 'newyear' ? DEFAULT_NEWYEAR_CARD : DEFAULT_CARD;

    let rituals: RevealRitual[] = fallback.rituals;
    if (Array.isArray(parsed.t)) {
      const valid = parsed.t.filter(
        (item, idx, arr): item is RevealRitual =>
          ALL_RITUALS.includes(item) && arr.indexOf(item) === idx,
      );
      if (valid.length > 0) {
        rituals = valid;
      }
    } else if (typeof parsed.t === 'string' && ALL_RITUALS.includes(parsed.t)) {
      rituals = [parsed.t];
    }

    const palette =
      parsed.c && VALID_PALETTES.includes(parsed.c) ? parsed.c : fallback.palette;
    const snowMode =
      parsed.n && VALID_SNOW.includes(parsed.n) ? parsed.n : fallback.snowMode;

    return {
      occasion,
      recipient: typeof parsed.r === 'string' && parsed.r.length > 0 ? parsed.r : fallback.recipient,
      sender: typeof parsed.s === 'string' && parsed.s.length > 0 ? parsed.s : fallback.sender,
      headline: typeof parsed.h === 'string' && parsed.h.length > 0 ? parsed.h : fallback.headline,
      message: typeof parsed.m === 'string' && parsed.m.length > 0 ? parsed.m : fallback.message,
      postscript: typeof parsed.p === 'string' ? parsed.p : '',
      rituals,
      palette,
      snowMode,
    };
  } catch {
    return null;
  }
}

export function extractCardFromLocation(): { card: GreetingCardData; isSharedLink: boolean } {
  if (typeof window === 'undefined') {
    return { card: DEFAULT_NEWYEAR_CARD, isSharedLink: false };
  }

  const hash = window.location.hash;
  if (hash && hash.includes('c=')) {
    const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
    const encoded = hashParams.get('c');
    if (encoded) {
      const decoded = decodeCardData(encoded);
      if (decoded) {
        return { card: decoded, isSharedLink: true };
      }
    }
  }

  const searchParams = new URLSearchParams(window.location.search);
  const queryEncoded = searchParams.get('c');
  if (queryEncoded) {
    const decoded = decodeCardData(queryEncoded);
    if (decoded) {
      return { card: decoded, isSharedLink: true };
    }
  }

  return { card: DEFAULT_NEWYEAR_CARD, isSharedLink: false };
}

export function buildShareableUrl(card: GreetingCardData): string {
  const encoded = encodeCardData(card);
  if (typeof window === 'undefined') {
    return `#c=${encoded}`;
  }
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#c=${encoded}`;
}
