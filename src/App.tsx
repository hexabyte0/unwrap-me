import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Lightbulb, Sparkles, TreePine, Volume2, VolumeX } from 'lucide-react';
import { CardComposer } from './components/CardComposer';
import { ChampagneRitual } from './components/ChampagneRitual';
import { CountdownRitual } from './components/CountdownRitual';
import { FairyLightsBar } from './components/FairyLightsBar';
import { FireworksRitual } from './components/FireworksRitual';
import { GiftRitual } from './components/GiftRitual';
import { GreetingRevealCard } from './components/GreetingRevealCard';
import { LightsRitual } from './components/LightsRitual';
import { PresetsGallery } from './components/PresetsGallery';
import { SnowCanvas } from './components/SnowCanvas';
import { SnowGlobeRitual } from './components/SnowGlobeRitual';
import {
  ALL_RITUALS,
  DEFAULT_CARD,
  DEFAULT_NEWYEAR_CARD,
  GENERATED_ASSETS,
  getRitualsForOccasion,
  GreetingCardData,
  Occasion,
  RevealRitual,
  RITUAL_META,
} from './types/greeting';
import { initAnalytics, trackPageView } from './utils/analytics';
import { soundEngine } from './utils/soundEngine';
import { extractCardFromLocation } from './utils/urlCodec';

type ActiveView = 'stage' | 'compose' | 'presets';

interface AppHistoryState {
  __unwrapme: true;
  view: ActiveView;
  occasion: Occasion;
  previewFromComposer: boolean;
}

const INITIAL_BULBS = [true, false, true, true, false, true, false, true, true, false, true];
const ALL_LIT_BULBS = Array.from({ length: 11 }, () => true);
const ALL_OFF_BULBS = Array.from({ length: 11 }, () => false);

const DRAFT_STORAGE_KEYS: Record<Occasion, string> = {
  christmas: 'unwrapme_draft_christmas_v1',
  newyear: 'unwrapme_draft_newyear_v1',
};

function loadSavedDraft(occasion: Occasion, fallback: GreetingCardData): GreetingCardData {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEYS[occasion]);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<GreetingCardData>;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const validRituals = Array.isArray(parsed.rituals)
      ? parsed.rituals.filter(
          (r, idx, arr): r is RevealRitual =>
            ALL_RITUALS.includes(r) && arr.indexOf(r) === idx,
        )
      : [];

    return {
      occasion,
      recipient: typeof parsed.recipient === 'string' ? parsed.recipient : fallback.recipient,
      sender: typeof parsed.sender === 'string' ? parsed.sender : fallback.sender,
      headline: typeof parsed.headline === 'string' ? parsed.headline : fallback.headline,
      message: typeof parsed.message === 'string' ? parsed.message : fallback.message,
      postscript: typeof parsed.postscript === 'string' ? parsed.postscript : fallback.postscript,
      rituals: validRituals.length > 0 ? validRituals : fallback.rituals,
      palette:
        parsed.palette === 'crimson' || parsed.palette === 'pine' || parsed.palette === 'midnight'
          ? parsed.palette
          : fallback.palette,
      snowMode:
        parsed.snowMode === 'gentle' || parsed.snowMode === 'flurry' || parsed.snowMode === 'starlight'
          ? parsed.snowMode
          : fallback.snowMode,
    };
  } catch {
    return fallback;
  }
}

function saveDraft(occasion: Occasion, card: GreetingCardData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_STORAGE_KEYS[occasion], JSON.stringify(card));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export default function App() {
  const initialState = extractCardFromLocation();

  const [occasion, setOccasion] = useState<Occasion>(initialState.card.occasion);
  const [christmasCard, setChristmasCard] = useState<GreetingCardData>(() =>
    initialState.isSharedLink && initialState.card.occasion === 'christmas'
      ? initialState.card
      : loadSavedDraft('christmas', DEFAULT_CARD),
  );
  const [newYearCard, setNewYearCard] = useState<GreetingCardData>(() =>
    initialState.isSharedLink && initialState.card.occasion === 'newyear'
      ? initialState.card
      : loadSavedDraft('newyear', DEFAULT_NEWYEAR_CARD),
  );

  const [isSharedRecipientView, setIsSharedRecipientView] = useState<boolean>(
    initialState.isSharedLink,
  );
  const [view, setView] = useState<ActiveView>('stage');
  const [previewFromComposer, setPreviewFromComposer] = useState<boolean>(false);
  const [isRevealed, setIsRevealed] = useState<boolean>(false);
  const [ritualStepIndex, setRitualStepIndex] = useState<number>(0);
  const [ritualInstanceKey, setRitualInstanceKey] = useState<number>(0);

  const initialFirstRitual = initialState.card.rituals[0] ?? 'gift';
  const [litBulbs, setLitBulbs] = useState<boolean[]>(
    initialFirstRitual === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS,
  );
  const [snowBurstCounter, setSnowBurstCounter] = useState<number>(0);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [backdropError, setBackdropError] = useState<boolean>(false);

  const isNewYear = occasion === 'newyear';
  const card = isNewYear ? newYearCard : christmasCard;

  const christmasCardRef = useRef(christmasCard);
  const newYearCardRef = useRef(newYearCard);
  useEffect(() => {
    christmasCardRef.current = christmasCard;
    if (!isSharedRecipientView) {
      saveDraft('christmas', christmasCard);
    }
  }, [christmasCard, isSharedRecipientView]);

  useEffect(() => {
    newYearCardRef.current = newYearCard;
    if (!isSharedRecipientView) {
      saveDraft('newyear', newYearCard);
    }
  }, [newYearCard, isSharedRecipientView]);

  const setActiveCard = useCallback(
    (updater: GreetingCardData | ((prev: GreetingCardData) => GreetingCardData)) => {
      if (isNewYear) {
        setNewYearCard((prev) =>
          typeof updater === 'function' ? updater(prev) : updater,
        );
      } else {
        setChristmasCard((prev) =>
          typeof updater === 'function' ? updater(prev) : updater,
        );
      }
    },
    [isNewYear],
  );

  const occasionRituals = getRitualsForOccasion(occasion);
  const activeRituals: RevealRitual[] =
    card.rituals.length > 0 ? card.rituals : [occasionRituals[0]];
  const currentRitual: RevealRitual =
    activeRituals[Math.min(ritualStepIndex, activeRituals.length - 1)];

  const internalHistoryDepthRef = useRef(0);

  const pushAppHistory = useCallback(
    (nextView: ActiveView, nextOccasion: Occasion, nextPreviewFromComposer: boolean) => {
      if (typeof window === 'undefined') return;
      const state: AppHistoryState = {
        __unwrapme: true,
        view: nextView,
        occasion: nextOccasion,
        previewFromComposer: nextPreviewFromComposer,
      };
      try {
        window.history.pushState(state, '', window.location.href);
        internalHistoryDepthRef.current += 1;
      } catch {
        // Ignore History API restrictions in sandboxed contexts
      }
    },
    [],
  );

  // Seed initial history state so browser/mobile Back button always returns cleanly
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const current = window.history.state as AppHistoryState | null;
    if (!current || !current.__unwrapme) {
      const initialHistoryState: AppHistoryState = {
        __unwrapme: true,
        view: 'stage',
        occasion: initialState.card.occasion,
        previewFromComposer: false,
      };
      try {
        window.history.replaceState(initialHistoryState, '', window.location.href);
      } catch {
        // Ignore History API restrictions
      }
    }
    // Run only once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initialize Firebase Analytics safely (automatic initial page_view via GA4)
  const hasTrackedInitialViewRef = useRef(false);
  useEffect(() => {
    void initAnalytics();
  }, []);

  // Track SPA view transitions as page_view events without duplicating the initial load
  useEffect(() => {
    if (!hasTrackedInitialViewRef.current) {
      hasTrackedInitialViewRef.current = true;
      return;
    }
    const basePath = typeof window !== 'undefined' ? window.location.pathname : '/';
    const viewSuffix = view === 'stage' ? '' : `${view}`;
    const pagePath = basePath.endsWith('/') ? `${basePath}${viewSuffix}` : `${basePath}/${viewSuffix}`;
    trackPageView(`UnWrap Me — ${view}`, pagePath);
  }, [view]);

  // Sync browser & mobile hardware Back / Forward navigation (popstate)
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      internalHistoryDepthRef.current = Math.max(0, internalHistoryDepthRef.current - 1);
      const state = event.state as AppHistoryState | null;
      if (state && state.__unwrapme) {
        const targetCard =
          state.occasion === 'newyear' ? newYearCardRef.current : christmasCardRef.current;
        const first =
          targetCard.rituals[0] ?? (state.occasion === 'newyear' ? 'fireworks' : 'gift');

        setOccasion(state.occasion);
        setView(state.view);
        setPreviewFromComposer(Boolean(state.previewFromComposer));
        setIsRevealed(false);
        setRitualStepIndex(0);
        setRitualInstanceKey((k) => k + 1);
        setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      // Fallback when navigating to/from a shared #c=... hash link
      const next = extractCardFromLocation();
      const first =
        next.card.rituals[0] ?? (next.card.occasion === 'newyear' ? 'fireworks' : 'gift');
      setOccasion(next.card.occasion);
      if (next.isSharedLink) {
        if (next.card.occasion === 'newyear') {
          setNewYearCard(next.card);
        } else {
          setChristmasCard(next.card);
        }
      }
      setIsSharedRecipientView(next.isSharedLink);
      setView('stage');
      setPreviewFromComposer(false);
      setIsRevealed(false);
      setRitualStepIndex(0);
      setRitualInstanceKey((k) => k + 1);
      setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Reset image error state if occasion switches to a different backdrop image
  useEffect(() => {
    setBackdropError(false);
  }, [occasion]);

  // Listen to hash changes so pasting or opening another shared link updates live
  useEffect(() => {
    const handleHashChange = () => {
      const next = extractCardFromLocation();
      if (next.isSharedLink) {
        const first =
          next.card.rituals[0] ?? (next.card.occasion === 'newyear' ? 'fireworks' : 'gift');
        setOccasion(next.card.occasion);
        if (next.card.occasion === 'newyear') {
          setNewYearCard(next.card);
        } else {
          setChristmasCard(next.card);
        }
        setIsSharedRecipientView(true);
        setView('stage');
        setPreviewFromComposer(false);
        setIsRevealed(false);
        setRitualStepIndex(0);
        setRitualInstanceKey((k) => k + 1);
        setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const anyLightsOn = litBulbs.some(Boolean);
  const allLightsOn = litBulbs.every(Boolean);

  const triggerSnowBurst = useCallback(() => {
    setSnowBurstCounter((c) => c + 1);
  }, []);

  const handleToggleSingleBulb = useCallback((index: number) => {
    setLitBulbs((prev) => prev.map((on, idx) => (idx === index ? !on : on)));
  }, []);

  const handleToggleAllLights = () => {
    const turningOn = !allLightsOn;
    if (turningOn) {
      soundEngine.playRibbonUntie();
      setLitBulbs(ALL_LIT_BULBS);
      triggerSnowBurst();
    } else {
      setLitBulbs(ALL_OFF_BULBS);
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  };

  const handleSwitchOccasion = (nextOccasion: Occasion) => {
    if (nextOccasion === occasion) return;
    const targetCard = nextOccasion === 'newyear' ? newYearCard : christmasCard;
    const first =
      targetCard.rituals[0] ?? (nextOccasion === 'newyear' ? 'fireworks' : 'gift');

    setOccasion(nextOccasion);
    setIsSharedRecipientView(false);
    setPreviewFromComposer(false);
    setIsRevealed(false);
    setRitualStepIndex(0);
    setRitualInstanceKey((k) => k + 1);
    setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
    pushAppHistory(view, nextOccasion, false);
  };

  const handleRitualComplete = useCallback(() => {
    setSnowBurstCounter((c) => c + 1);
    if (ritualStepIndex < activeRituals.length - 1) {
      const nextIndex = ritualStepIndex + 1;
      const nextRitual = activeRituals[nextIndex];
      setRitualStepIndex(nextIndex);
      setRitualInstanceKey((k) => k + 1);
      setLitBulbs(nextRitual === 'lights' ? ALL_OFF_BULBS : ALL_LIT_BULBS);
    } else {
      setIsRevealed(true);
      setLitBulbs(ALL_LIT_BULBS);
    }
  }, [activeRituals, ritualStepIndex]);

  const handleLightsProgress = useCallback((litCount: number, total: number) => {
    const proportion = Math.round((litCount / Math.max(1, total)) * 11);
    setLitBulbs(Array.from({ length: 11 }, (_, idx) => idx < proportion));
  }, []);

  const handleReplay = () => {
    const first = activeRituals[0] ?? occasionRituals[0];
    setIsRevealed(false);
    setRitualStepIndex(0);
    setRitualInstanceKey((k) => k + 1);
    setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
  };

  const handleSwitchShowcaseRitual = (nextRitual: RevealRitual) => {
    setActiveCard((prev) => ({ ...prev, rituals: [nextRitual] }));
    setIsRevealed(false);
    setRitualStepIndex(0);
    setRitualInstanceKey((k) => k + 1);
    setLitBulbs(nextRitual === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
  };

  const handleOpenStage = (fromComposer = false) => {
    const first = activeRituals[0] ?? occasionRituals[0];
    const shouldPush = view !== 'stage' || previewFromComposer !== fromComposer;
    setView('stage');
    setPreviewFromComposer(fromComposer);
    setIsRevealed(false);
    setRitualStepIndex(0);
    setRitualInstanceKey((k) => k + 1);
    setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
    if (shouldPush) {
      pushAppHistory('stage', occasion, fromComposer);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenComposer = () => {
    const shouldPush = view !== 'compose';
    setIsSharedRecipientView(false);
    setPreviewFromComposer(false);
    setView('compose');
    if (shouldPush) {
      pushAppHistory('compose', occasion, false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnToComposerFromPreview = () => {
    if (typeof window !== 'undefined' && internalHistoryDepthRef.current > 0) {
      window.history.back();
      return;
    }
    setPreviewFromComposer(false);
    setView('compose');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPresets = () => {
    const shouldPush = view !== 'presets';
    setIsSharedRecipientView(false);
    setPreviewFromComposer(false);
    setView('presets');
    if (shouldPush) {
      pushAppHistory('presets', occasion, false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPresetToOpen = (presetCard: GreetingCardData) => {
    const first =
      presetCard.rituals[0] ?? (presetCard.occasion === 'newyear' ? 'fireworks' : 'gift');
    setOccasion(presetCard.occasion);
    if (presetCard.occasion === 'newyear') {
      setNewYearCard(presetCard);
    } else {
      setChristmasCard(presetCard);
    }
    setIsSharedRecipientView(false);
    setPreviewFromComposer(false);
    setView('stage');
    setIsRevealed(false);
    setRitualStepIndex(0);
    setRitualInstanceKey((k) => k + 1);
    setLitBulbs(first === 'lights' ? ALL_OFF_BULBS : INITIAL_BULBS);
    pushAppHistory('stage', presetCard.occasion, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPresetToEdit = (presetCard: GreetingCardData) => {
    setOccasion(presetCard.occasion);
    if (presetCard.occasion === 'newyear') {
      setNewYearCard(presetCard);
    } else {
      setChristmasCard(presetCard);
    }
    setIsSharedRecipientView(false);
    setPreviewFromComposer(false);
    setView('compose');
    pushAppHistory('compose', presetCard.occasion, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const backdropSrc = isNewYear
    ? GENERATED_ASSETS.newYearBackdrop
    : GENERATED_ASSETS.winterBackdrop;

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden text-[#F5EFE4] transition-colors duration-700 ${
        isNewYear ? 'bg-[#0A0E1C]' : 'bg-[#0B1A16]'
      }`}
    >
      {/* Atmospheric Backdrop with Measured Contrast Scrim */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {!backdropError ? (
          <img
            src={backdropSrc}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setBackdropError(true)}
            className="h-full w-full scale-105 object-cover object-center transition-all duration-1000"
            style={{
              opacity: isNewYear ? (anyLightsOn ? 0.36 : 0.24) : anyLightsOn ? 0.34 : 0.2,
              filter: anyLightsOn
                ? 'brightness(0.95) saturate(1.06)'
                : 'brightness(0.68) saturate(0.85)',
            }}
          />
        ) : null}

        {/* Measured scrim ensuring WCAG AA readability in both Natale & Capodanno themes */}
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: isNewYear
              ? anyLightsOn
                ? 'radial-gradient(ellipse at 50% 18%, rgba(229, 188, 100, 0.16) 0%, rgba(10, 14, 28, 0.72) 54%, rgba(7, 10, 21, 0.96) 100%)'
                : 'radial-gradient(ellipse at 50% 18%, rgba(19, 28, 56, 0.52) 0%, rgba(10, 14, 28, 0.86) 54%, rgba(7, 10, 21, 0.98) 100%)'
              : anyLightsOn
                ? 'radial-gradient(ellipse at 50% 18%, rgba(226, 183, 101, 0.14) 0%, rgba(11, 26, 22, 0.72) 54%, rgba(8, 20, 17, 0.96) 100%)'
                : 'radial-gradient(ellipse at 50% 18%, rgba(18, 40, 34, 0.55) 0%, rgba(11, 26, 22, 0.86) 54%, rgba(8, 18, 15, 0.98) 100%)',
          }}
        />
      </div>

      {/* Live Ambient Canvas: Snowfall (Natale) or Rising Champagne Stardust + Fireworks (Capodanno) */}
      <SnowCanvas
        occasion={occasion}
        mode={card.snowMode}
        burstCounter={snowBurstCounter}
        lightsOn={anyLightsOn}
      />

      {/* Top Navigation Bar with Natale / Capodanno Switch */}
      <header
        className={`relative z-30 border-b backdrop-blur-md transition-colors duration-500 ${
          isNewYear
            ? 'border-[#E5BC64]/16 bg-[#0A0E1C]/82'
            : 'border-[#E2C896]/14 bg-[#0B1A16]/80'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1160px] items-center justify-between gap-4 px-4 sm:gap-6 sm:px-6 lg:px-8">
          {/* Brand icon + single-line wordmark */}
          <button
            type="button"
            onClick={() => handleOpenStage(false)}
            className="inline-flex cursor-pointer items-center gap-2.5 font-serif text-2xl font-semibold tracking-tight text-[#FBF7EF] transition-colors hover:text-[#E8C57B] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0"
          >
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/1798157334343_627ebf64.jpg`}
              alt="UnWrap Me"
              referrerPolicy="no-referrer"
              className="h-9 w-9 shrink-0 rounded-lg border border-[#E2C896]/30 object-cover shadow-sm"
            />
            <span className="hidden sm:inline">UnWrap Me</span>
          </button>

          {/* Top Natale / Capodanno Switch */}
          <div
            role="tablist"
            aria-label="Scegli la festività"
            className={`inline-flex items-center gap-1 rounded-lg border p-1 shrink-0 ${
              isNewYear
                ? 'border-[#E5BC64]/24 bg-[#121931]/90'
                : 'border-[#E2C896]/22 bg-[#122620]/90'
            }`}
          >
            <button
              type="button"
              role="tab"
              aria-selected={!isNewYear}
              onClick={() => handleSwitchOccasion('christmas')}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                !isNewYear
                  ? 'bg-[#B4232A] text-[#FFFBF4] shadow-sm'
                  : 'text-[#C8C3B8] hover:text-[#FFFBF4]'
              }`}
            >
              <TreePine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Natale</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isNewYear}
              onClick={() => handleSwitchOccasion('newyear')}
              className={`inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isNewYear
                  ? 'bg-[#D8A94E] text-[#161108] shadow-sm'
                  : 'text-[#C8C3B8] hover:text-[#FFFBF4]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Capodanno</span>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Navigazione principale"
            className="hidden items-center gap-6 text-sm font-medium text-[#D6CEC0] lg:flex"
          >
            <button
              type="button"
              onClick={() => handleOpenStage(false)}
              className={`cursor-pointer border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'stage'
                  ? 'border-[#E2B765] text-[#FFFBF4]'
                  : 'border-transparent hover:text-[#FFFBF4]'
              }`}
            >
              Scopri gli auguri
            </button>
            <button
              type="button"
              onClick={handleOpenComposer}
              className={`cursor-pointer border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'compose'
                  ? 'border-[#E2B765] text-[#FFFBF4]'
                  : 'border-transparent hover:text-[#FFFBF4]'
              }`}
            >
              Crea un biglietto
            </button>
            <button
              type="button"
              onClick={handleOpenPresets}
              className={`cursor-pointer border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                view === 'presets'
                  ? 'border-[#E2B765] text-[#FFFBF4]'
                  : 'border-transparent hover:text-[#FFFBF4]'
              }`}
            >
              Idee pronte
            </button>
          </nav>

          {/* Primary Action Button */}
          <div className="flex items-center shrink-0">
            {view === 'compose' ? (
              <button
                type="button"
                onClick={() => handleOpenStage(true)}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg bg-[#D8A94E] px-4 py-2 text-xs font-semibold text-[#17120A] transition-colors hover:bg-[#E5BA64] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DBA0] whitespace-nowrap shrink-0 sm:text-sm"
              >
                Apri anteprima
              </button>
            ) : previewFromComposer ? (
              <button
                type="button"
                onClick={handleReturnToComposerFromPreview}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#D8A94E] px-4 py-2 text-xs font-semibold text-[#17120A] transition-colors hover:bg-[#E5BA64] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5DBA0] whitespace-nowrap shrink-0 sm:text-sm"
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Torna al link</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenComposer}
                className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 sm:text-sm ${
                  isNewYear
                    ? 'bg-[#D8A94E] text-[#161108] hover:bg-[#E7BD68]'
                    : 'bg-[#B4232A] text-[#FFFBF4] hover:bg-[#C62B33]'
                }`}
              >
                Crea i tuoi auguri
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Compact Secondary Nav on Mobile / Tablet (< lg) */}
      <nav
        aria-label="Navigazione mobile"
        className={`relative z-30 flex items-center justify-center gap-6 border-b px-4 py-2.5 text-xs font-medium text-[#D6CEC0] lg:hidden ${
          isNewYear
            ? 'border-[#E5BC64]/14 bg-[#0A0E1C]/78'
            : 'border-[#E2C896]/12 bg-[#0B1A16]/75'
        }`}
      >
        <button
          type="button"
          onClick={() => handleOpenStage(false)}
          className={`cursor-pointer whitespace-nowrap shrink-0 ${
            view === 'stage' ? 'text-[#E8C57B] underline underline-offset-4' : ''
          }`}
        >
          Scopri gli auguri
        </button>
        <button
          type="button"
          onClick={handleOpenComposer}
          className={`cursor-pointer whitespace-nowrap shrink-0 ${
            view === 'compose' ? 'text-[#E8C57B] underline underline-offset-4' : ''
          }`}
        >
          Crea biglietto
        </button>
        <button
          type="button"
          onClick={handleOpenPresets}
          className={`cursor-pointer whitespace-nowrap shrink-0 ${
            view === 'presets' ? 'text-[#E8C57B] underline underline-offset-4' : ''
          }`}
        >
          Idee pronte
        </button>
      </nav>

      {/* Main Content Area */}
      <main className="relative z-20 flex flex-1 flex-col">
        {view === 'stage' && (
          <div className="flex flex-1 flex-col">
            {/* Interactive Draped Fairy Lights across top of the stage */}
            <FairyLightsBar
              litBulbs={litBulbs}
              onToggleBulb={handleToggleSingleBulb}
            />

            {/* Main Centered Interactive Stage */}
            <section className="mx-auto flex w-full max-w-[1160px] flex-1 flex-col items-center justify-center px-4 pt-2 pb-12 sm:px-6 lg:px-8">
              {/* Quiet Preview Return Strip when testing from Composer */}
              {previewFromComposer && (
                <div className="mb-4 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5BC64]/28 bg-[#E5BC64]/10 px-4 py-2.5 text-xs text-[#F4E9D2]">
                  <span>
                    Stai provando il biglietto come destinatario. La tua bozza è al sicuro.
                  </span>
                  <button
                    type="button"
                    onClick={handleReturnToComposerFromPreview}
                    className="inline-flex cursor-pointer items-center gap-1.5 font-semibold text-[#F5D383] underline underline-offset-4 transition-colors hover:text-[#FFF5D9] whitespace-nowrap shrink-0"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Torna per copiare il link</span>
                  </button>
                </div>
              )}

              {/* Quiet Stage Toolbar: Ritual Switcher or Sequence Progress + Lights & Sound */}
              <div className="mb-6 flex w-full max-w-[780px] flex-wrap items-center justify-between gap-3 border-b border-[#E2C896]/14 pb-4">
                {!isSharedRecipientView && activeRituals.length === 1 ? (
                  <div
                    role="tablist"
                    aria-label="Scegli l’azione interattiva da provare"
                    className={`flex items-center gap-1 rounded-lg p-1 ${
                      isNewYear ? 'bg-[#121931]/90' : 'bg-[#122620]/90'
                    }`}
                  >
                    {occasionRituals.map((key) => {
                      const active = currentRitual === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => handleSwitchShowcaseRitual(key)}
                          className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? isNewYear
                                ? 'bg-[#223059] text-[#FFF9EE]'
                                : 'bg-[#203D33] text-[#FFF9EE]'
                              : 'text-[#C2B9AA] hover:text-[#FBF7EF]'
                          }`}
                        >
                          {RITUAL_META[key].shortTitle}
                        </button>
                      );
                    })}
                  </div>
                ) : activeRituals.length > 1 ? (
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#C8BEAC] tabular-nums">
                    <span className="font-medium text-[#E2B765]">
                      {isRevealed
                        ? `${activeRituals.length} tappe completate`
                        : `Tappa ${ritualStepIndex + 1} di ${activeRituals.length}`}
                    </span>
                    <span aria-hidden="true">·</span>
                    {activeRituals.map((ritualKey, idx) => {
                      const isDone = isRevealed || idx < ritualStepIndex;
                      const isCurrent = !isRevealed && idx === ritualStepIndex;
                      return (
                        <span key={ritualKey} className="inline-flex items-center gap-2">
                          {idx > 0 && <span aria-hidden="true">/</span>}
                          <span
                            className={
                              isCurrent
                                ? 'font-semibold text-[#FFFBF4]'
                                : isDone
                                  ? 'text-[#D8C5A0]'
                                  : 'text-[#8F897D]'
                            }
                          >
                            {idx + 1}. {RITUAL_META[ritualKey].shortTitle}
                          </span>
                        </span>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#C8BEAC]">
                    {isNewYear ? 'Auguri inviati da ' : 'Regalo inviato da '}
                    <span className="font-medium text-[#F5EFE4]">{card.sender}</span>
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleAllLights}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2C896]/22 px-3 py-1.5 text-xs font-medium text-[#EFE6D7] transition-colors hover:border-[#E2C896]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                      isNewYear ? 'bg-[#121931]/85 hover:bg-[#1A2546]' : 'bg-[#122620]/85 hover:bg-[#19332B]'
                    }`}
                  >
                    <Lightbulb
                      className={`h-3.5 w-3.5 ${
                        allLightsOn ? 'text-[#F5C96A]' : 'text-[#9D988E]'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{allLightsOn ? 'Spegni luci' : 'Accendi luci'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleMute}
                    aria-pressed={!isMuted}
                    aria-label={isMuted ? 'Attiva suoni festivi' : 'Disattiva suoni festivi'}
                    className={`inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#E2C896]/22 px-3 py-1.5 text-xs font-medium text-[#EFE6D7] transition-colors hover:border-[#E2C896]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E2B765] whitespace-nowrap shrink-0 ${
                      isNewYear ? 'bg-[#121931]/85 hover:bg-[#1A2546]' : 'bg-[#122620]/85 hover:bg-[#19332B]'
                    }`}
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="h-3.5 w-3.5 text-[#9D988E]" aria-hidden="true" />
                        <span>Audio off</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5 text-[#E2B765]" aria-hidden="true" />
                        <span>Audio on</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Focal Stage Anchor: Active Interactive Ritual or Revealed Letterpress Card */}
              <div className="w-full">
                {isRevealed ? (
                  <GreetingRevealCard
                    card={card}
                    onReplay={handleReplay}
                    onCreateOwn={
                      previewFromComposer
                        ? handleReturnToComposerFromPreview
                        : handleOpenComposer
                    }
                    primaryCtaLabel={
                      previewFromComposer ? 'Torna al link da copiare' : undefined
                    }
                  />
                ) : currentRitual === 'gift' ? (
                  <GiftRitual
                    key={`gift-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    palette={card.palette}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                ) : currentRitual === 'lights' ? (
                  <LightsRitual
                    key={`lights-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    onLightsLitChange={handleLightsProgress}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                ) : currentRitual === 'globe' ? (
                  <SnowGlobeRitual
                    key={`globe-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                ) : currentRitual === 'fireworks' ? (
                  <FireworksRitual
                    key={`fireworks-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                ) : currentRitual === 'toast' ? (
                  <ChampagneRitual
                    key={`toast-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                ) : (
                  <CountdownRitual
                    key={`countdown-${ritualStepIndex}-${ritualInstanceKey}`}
                    recipient={card.recipient}
                    onStepFeedback={triggerSnowBurst}
                    onComplete={handleRitualComplete}
                  />
                )}
              </div>
            </section>
          </div>
        )}

        {view === 'compose' && (
          <CardComposer
            card={card}
            onChange={setActiveCard}
            onPreview={() => handleOpenStage(true)}
          />
        )}

        {view === 'presets' && (
          <PresetsGallery
            occasion={occasion}
            onOpenPreset={handleSelectPresetToOpen}
            onEditPreset={handleSelectPresetToEdit}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer
        className={`relative z-20 border-t transition-colors duration-500 ${
          isNewYear
            ? 'border-[#E5BC64]/14 bg-[#070B17]/82'
            : 'border-[#E2C896]/12 bg-[#091512]/80'
        }`}
      >
        <div className="mx-auto flex max-w-[1160px] flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-[#A39C8F] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/1798157334343_627ebf64.jpg`}
              alt=""
              aria-hidden="true"
              referrerPolicy="no-referrer"
              className="h-5 w-5 shrink-0 rounded object-cover"
            />
            <span className="font-serif text-sm font-semibold text-[#DFD5C4]">UnWrap Me</span>
            <span aria-hidden="true">·</span>
            <span>
              {isNewYear
                ? 'Auguri di Capodanno interattivi, condivisibili con un solo link'
                : 'Auguri di Natale interattivi, condivisibili con un solo link'}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handleOpenPresets}
              className="cursor-pointer transition-colors hover:text-[#F5EFE4] whitespace-nowrap"
            >
              Idee pronte
            </button>
            <button
              type="button"
              onClick={handleOpenComposer}
              className="cursor-pointer transition-colors hover:text-[#F5EFE4] whitespace-nowrap"
            >
              Crea il tuo biglietto
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
