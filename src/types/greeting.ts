import winterBackdropImg from '../assets/images/christmas_winter_backdrop.webp';
import snowGlobeCottageImg from '../assets/images/snow_globe_cottage.webp';
import botanicalHollyImg from '../assets/images/botanical_holly_engraving.webp';
import newYearBackdropImg from '../assets/images/newyear_midnight_backdrop.webp';
import brandLogoImg from '../assets/images/brand_logo.webp';

export type Occasion = 'christmas' | 'newyear';

export type ChristmasRitual = 'gift' | 'lights' | 'globe';
export type NewYearRitual = 'fireworks' | 'toast' | 'countdown';
export type RevealRitual = ChristmasRitual | NewYearRitual;

export type CardPalette = 'crimson' | 'pine' | 'midnight';
export type SnowMode = 'gentle' | 'flurry' | 'starlight';

export interface GreetingCardData {
  occasion: Occasion;
  recipient: string;
  sender: string;
  headline: string;
  message: string;
  postscript: string;
  rituals: RevealRitual[];
  palette: CardPalette;
  snowMode: SnowMode;
}

export interface PresetCardItem {
  id: string;
  occasion: Occasion;
  category: string;
  label: string;
  summary: string;
  card: GreetingCardData;
}

export const CHRISTMAS_RITUALS: ChristmasRitual[] = ['gift', 'lights', 'globe'];
export const NEWYEAR_RITUALS: NewYearRitual[] = ['fireworks', 'toast', 'countdown'];
export const ALL_RITUALS: RevealRitual[] = [...CHRISTMAS_RITUALS, ...NEWYEAR_RITUALS];

export function getRitualsForOccasion(occasion: Occasion): RevealRitual[] {
  return occasion === 'newyear' ? NEWYEAR_RITUALS : CHRISTMAS_RITUALS;
}

export const GENERATED_ASSETS = {
  winterBackdrop: winterBackdropImg,
  snowGlobeCottage: snowGlobeCottageImg,
  botanicalHolly: botanicalHollyImg,
  newYearBackdrop: newYearBackdropImg,
  brandLogo: brandLogoImg,
} as const;

export const DEFAULT_CARD: GreetingCardData = {
  occasion: 'christmas',
  recipient: 'A chi porto nel cuore',
  sender: 'Con tutto il mio affetto, Elena',
  headline: 'Che sia un Natale di luce lenta e casa calda',
  message:
    'In mezzo alla fretta dell’anno che si chiude, ti mando un pensiero silenzioso e luminoso come la prima neve sulla finestra. Che questi giorni portino tavole piene di risate sincere, tempo senza orologio e la serenità delle cose semplici condivise con chi ami.',
  postscript: 'P.S. Tieniti pronto: appena ci vediamo brindiamo davanti a una fetta di panettone.',
  rituals: ['gift'],
  palette: 'crimson',
  snowMode: 'gentle',
};

export const DEFAULT_NEWYEAR_CARD: GreetingCardData = {
  occasion: 'newyear',
  recipient: 'A un anno che comincia insieme',
  sender: 'Con affetto, Lorenzo',
  headline: 'Buon 2027 di scintille, coraggio e giorni felici',
  message:
    'Lasciamo andare tutto ciò che pesa e teniamo stretto quello che ci ha fatto sorridere. Ti auguro dodici mesi pieni di strade nuove, piccoli traguardi inattesi e persone con cui valga sempre la pena alzare il calice.',
  postscript: 'P.S. A mezzanotte esprimi un desiderio grande: io faccio il tifo per te.',
  rituals: ['fireworks'],
  palette: 'midnight',
  snowMode: 'starlight',
};

export const PRESET_CARDS: PresetCardItem[] = [
  {
    id: 'famiglia',
    occasion: 'christmas',
    category: 'Famiglia',
    label: 'Calore di casa',
    summary: 'Accendi prima le luci dell’abete e poi scarta il pacco cremisi per un pensiero affettuoso dedicato alla famiglia.',
    card: {
      occasion: 'christmas',
      recipient: 'Alla mia famiglia',
      sender: 'Con infinito affetto, Marco',
      headline: 'Buon Natale a chi è sempre casa',
      message:
        'Grazie per esserci in ogni stagione, per le telefonate improvvise e per la pace che sento ogni volta che torniamo attorno allo stesso tavolo. Vi auguro un Natale sereno, pieno di abbracci lunghi e piccoli momenti che restano nella memoria.',
      postscript: 'P.S. Non mangiate tutto il torrone prima che arrivi.',
      rituals: ['lights', 'gift'],
      palette: 'crimson',
      snowMode: 'gentle',
    },
  },
  {
    id: 'amici',
    occasion: 'christmas',
    category: 'Amici',
    label: 'Luci nella sera',
    summary: 'Accendi una a una le luci dell’abete per svelare un augurio complice agli amici di sempre.',
    card: {
      occasion: 'christmas',
      recipient: 'Cari amici',
      sender: 'Un abbraccio grande, Giulia',
      headline: 'Alle risate che scaldano l’inverno',
      message:
        'Un altro anno passato tra chiacchiere fino a tardi, piani improvvisati e sostegno nei giorni difficili. Vi auguro feste leggere, riposo vero e un nuovo anno ricco di strade belle da percorrere ancora insieme.',
      postscript: 'P.S. Prima della Befana organizziamo la nostra serata tombola.',
      rituals: ['lights'],
      palette: 'pine',
      snowMode: 'starlight',
    },
  },
  {
    id: 'speciale',
    occasion: 'christmas',
    category: 'Persona speciale',
    label: 'Sfera di neve alpina',
    summary: 'Agita la sfera di cristallo e poi scarta il regalo per svelare una dedica intima sotto la neve.',
    card: {
      occasion: 'christmas',
      recipient: 'Per te',
      sender: 'Sempre con te, Matteo',
      headline: 'Il mio posto preferito sotto la neve',
      message:
        'Tra tutte le luci di dicembre, la più bella resta il tempo che condividiamo ogni giorno. Grazie per la gentilezza con cui rendi speciali anche i pomeriggi normali. Buon Natale, che sia dolce esattamente come te.',
      postscript: 'P.S. Guarda sotto l’albero, c’è ancora una piccola sorpresa vera.',
      rituals: ['globe', 'gift'],
      palette: 'midnight',
      snowMode: 'flurry',
    },
  },
  {
    id: 'colleghi',
    occasion: 'christmas',
    category: 'Colleghi e collaboratori',
    label: 'Augurio elegante',
    summary: 'Un biglietto essenziale e raffinato per ringraziare chi ha condiviso progetti e traguardi.',
    card: {
      occasion: 'christmas',
      recipient: 'Caro team',
      sender: 'Un caro saluto, Chiara',
      headline: 'Buone Feste e grazie per questo percorso',
      message:
        'Chiudere l’anno lavorando con persone attente e generose è il regalo più prezioso. Vi auguro giorni di meritata quiete, energia nuova e un anno pieno di soddisfazioni personali e professionali.',
      postscript: 'P.S. Ci rivediamo a gennaio con un caffè caldo e nuove idee.',
      rituals: ['lights'],
      palette: 'crimson',
      snowMode: 'gentle',
    },
  },
];

export const NEWYEAR_PRESET_CARDS: PresetCardItem[] = [
  {
    id: 'ny-amici',
    occasion: 'newyear',
    category: 'Amici',
    label: 'Brindisi e fuochi di mezzanotte',
    summary: 'Stappa lo spumante e fai scoppiare i fuochi d’artificio per dare il benvenuto al nuovo anno con gli amici.',
    card: {
      occasion: 'newyear',
      recipient: 'Alla banda di sempre',
      sender: 'Pronto al brindisi, Luca',
      headline: 'Che il 2027 brilli quanto le nostre serate',
      message:
        'Un altro giro di calendario insieme, tra viaggi decisi all’ultimo minuto, risate senza fiato e nuove storie da raccontare. Alziamo i calici a tutto ciò che ci aspetta: che sia un anno leggero, sorprendente e pieno di avventure condivise.',
      postscript: 'P.S. Il primo brindisi dell’anno lo facciamo dal vivo.',
      rituals: ['toast', 'fireworks'],
      palette: 'midnight',
      snowMode: 'starlight',
    },
  },
  {
    id: 'ny-famiglia',
    occasion: 'newyear',
    category: 'Famiglia',
    label: 'Cielo d’oro sul nuovo anno',
    summary: 'Accendi tre fuochi d’artificio nel cielo notturno per svelare un augurio caldo e luminoso alla famiglia.',
    card: {
      occasion: 'newyear',
      recipient: 'Alla mia famiglia',
      sender: 'Con tutto il bene, Sara',
      headline: 'Buon Anno Nuovo, ricco di pace e salute',
      message:
        'Mentre l’anno vecchio saluta tra le scintille, il mio desiderio più grande resta vedervi sereni e uniti ogni giorno. Che il 2027 porti nelle vostre case tranquillità, gioia semplice e tanti nuovi motivi per festeggiare insieme.',
      postscript: 'P.S. Lenticchie pronte e telefoni accesi a mezzanotte!',
      rituals: ['fireworks'],
      palette: 'crimson',
      snowMode: 'starlight',
    },
  },
  {
    id: 'ny-speciale',
    occasion: 'newyear',
    category: 'Persona speciale',
    label: 'Rintocchi di mezzanotte',
    summary: 'Segui il conto alla rovescia fino allo scoccare delle 00:00 e illumina il cielo per scoprire una dedica.',
    card: {
      occasion: 'newyear',
      recipient: 'Per te, allo scoccare della mezzanotte',
      sender: 'Sempre al tuo fianco, Andrea',
      headline: 'Il mio miglior inizio sei tu',
      message:
        'Se dovessi scegliere un solo momento da portare nel nuovo anno, sceglierei ogni sguardo condiviso con te. Grazie per aver reso luminosi gli ultimi dodici mesi: non vedo l’ora di scrivere insieme tutte le pagine del 2027.',
      postscript: 'P.S. Conta fino a tre e guarda fuori dalla finestra.',
      rituals: ['countdown', 'fireworks'],
      palette: 'midnight',
      snowMode: 'flurry',
    },
  },
  {
    id: 'ny-colleghi',
    occasion: 'newyear',
    category: 'Colleghi e clienti',
    label: 'Brindisi ai nuovi traguardi',
    summary: 'Stappa la bottiglia millesimata per condividere un augurio sobrio ed elegante per l’anno che arriva.',
    card: {
      occasion: 'newyear',
      recipient: 'Cari colleghi e partner',
      sender: 'Un cordiale saluto, Elena',
      headline: 'Buon 2027 e nuovi traguardi insieme',
      message:
        'Guardiamo all’anno appena trascorso con gratitudine per ogni progetto costruito insieme. L’augurio per il 2027 è di continuare con entusiasmo, idee chiare e nuove sfide ricche di soddisfazioni.',
      postscript: 'P.S. A presto per inaugurare i nuovi progetti di gennaio.',
      rituals: ['toast'],
      palette: 'pine',
      snowMode: 'gentle',
    },
  },
];

export const PALETTE_META: Record<
  CardPalette,
  {
    name: string;
    description: string;
    boxBase: string;
    boxShadow: string;
    boxLid: string;
    ribbon: string;
    ribbonHighlight: string;
    swatch: string;
    accentHex: string;
  }
> = {
  crimson: {
    name: 'Velluto Cremisi',
    description: 'Carta rossa veneziana con fiocco oro antico',
    boxBase: '#9E1F26',
    boxShadow: '#6F1218',
    boxLid: '#B4232A',
    ribbon: '#DFB460',
    ribbonHighlight: '#F5DBA0',
    swatch: '#B4232A',
    accentHex: '#B4232A',
  },
  pine: {
    name: 'Pino d’Inverno',
    description: 'Carta verde abete con nastro champagne e bacche',
    boxBase: '#194737',
    boxShadow: '#0F2E23',
    boxLid: '#215B47',
    ribbon: '#E3BD72',
    ribbonHighlight: '#F7E2B2',
    swatch: '#215B47',
    accentHex: '#1D5642',
  },
  midnight: {
    name: 'Notte Dorata',
    description: 'Blu mezzanotte stellato con dettagli oro champagne',
    boxBase: '#1C2B42',
    boxShadow: '#111B2B',
    boxLid: '#253856',
    ribbon: '#E2B765',
    ribbonHighlight: '#F7E0A3',
    swatch: '#253856',
    accentHex: '#253856',
  },
};

export const RITUAL_META: Record<
  RevealRitual,
  {
    title: string;
    shortTitle: string;
    actionHint: string;
  }
> = {
  gift: {
    title: 'Scarta il regalo',
    shortTitle: 'Pacco regalo',
    actionHint: 'Sciogli il fiocco e solleva il coperchio per leggere gli auguri.',
  },
  lights: {
    title: 'Accendi le luci',
    shortTitle: 'Luci di Natale',
    actionHint: 'Accendi le lampadine dell’abete per illuminare il messaggio.',
  },
  globe: {
    title: 'Sfera di neve',
    shortTitle: 'Sfera di neve',
    actionHint: 'Agita la sfera di cristallo per risvegliare la neve e svelare la dedica.',
  },
  fireworks: {
    title: 'Fuochi d’artificio',
    shortTitle: 'Fuochi d’artificio',
    actionHint: 'Lancia i fuochi d’artificio nel cielo di mezzanotte per far apparire gli auguri.',
  },
  toast: {
    title: 'Stappa lo spumante',
    shortTitle: 'Brindisi',
    actionHint: 'Sciogli la gabbietta e stappa la bottiglia per brindare al 2027.',
  },
  countdown: {
    title: 'Conto alla rovescia',
    shortTitle: 'Mezzanotte',
    actionHint: 'Fai scoccare la mezzanotte con il conto alla rovescia per svelare il biglietto.',
  },
};

export const SNOW_META: Record<SnowMode, { label: string; newYearLabel: string; density: number }> = {
  gentle: { label: 'Neve lieve', newYearLabel: 'Scintille lievi', density: 1 },
  flurry: { label: 'Nevicata intensa', newYearLabel: 'Pioggia di stelle', density: 1.85 },
  starlight: { label: 'Fiocchi dorati', newYearLabel: 'Polvere d’oro', density: 1.25 },
};
