import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Search,
  MapPin,
  Music,
  Play,
  Pause,
  Loader2,
  ExternalLink,
  Volume2,
  VolumeX,
  X,
  SkipForward,
  Megaphone,
  Globe,
  Users,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Check,
  Copy,
  Instagram,
  Facebook,
  Linkedin,
  MessageCircle,
} from 'lucide-react';
import { useRadio } from '../contexts/RadioContext';
import { RadioStation } from '../types/station';

interface ExtendedRadioStation extends RadioStation {
  homepage?: string;
  city?: string;
  state?: string;
  country?: string;
  votes?: number;
  clickcount?: number;
}

interface PreRollAd {
  id: string;
  title: string;
  sponsor: string;
  audioUrl: string;
  bannerUrl?: string;
  durationSeconds: number;
  skipAfterSeconds: number;
}

interface CountryOption {
  code: string;
  name: string;
}

interface StationEngagement {
  listeners: number;
  anchorListeners: number;
  phase: number;
  likes: number;
  dislikes: number;
  userVote: 'like' | 'dislike' | null;
}

type ShareNetwork = 'whatsapp' | 'facebook' | 'linkedin' | 'x' | 'instagram';

const COUNTRIES: CountryOption[] = [
  { code: 'BR', name: 'Brasil' },
  { code: 'ALL', name: 'Todos os países' },
  { code: 'AF', name: 'Afeganistão' },
  { code: 'ZA', name: 'África do Sul' },
  { code: 'AL', name: 'Albânia' },
  { code: 'DE', name: 'Alemanha' },
  { code: 'AD', name: 'Andorra' },
  { code: 'AO', name: 'Angola' },
  { code: 'AI', name: 'Anguilla' },
  { code: 'AQ', name: 'Antártida' },
  { code: 'AG', name: 'Antígua e Barbuda' },
  { code: 'SA', name: 'Arábia Saudita' },
  { code: 'DZ', name: 'Argélia' },
  { code: 'AR', name: 'Argentina' },
  { code: 'AM', name: 'Armênia' },
  { code: 'AW', name: 'Aruba' },
  { code: 'AU', name: 'Austrália' },
  { code: 'AT', name: 'Áustria' },
  { code: 'AZ', name: 'Azerbaijão' },
  { code: 'BS', name: 'Bahamas' },
  { code: 'BD', name: 'Bangladesh' },
  { code: 'BB', name: 'Barbados' },
  { code: 'BH', name: 'Bahrein' },
  { code: 'BE', name: 'Bélgica' },
  { code: 'BZ', name: 'Belize' },
  { code: 'BJ', name: 'Benin' },
  { code: 'BM', name: 'Bermudas' },
  { code: 'BY', name: 'Bielorrússia' },
  { code: 'BO', name: 'Bolívia' },
  { code: 'BA', name: 'Bósnia e Herzegovina' },
  { code: 'BW', name: 'Botsuana' },
  { code: 'BN', name: 'Brunei' },
  { code: 'BG', name: 'Bulgária' },
  { code: 'BF', name: 'Burkina Faso' },
  { code: 'BI', name: 'Burundi' },
  { code: 'BT', name: 'Butão' },
  { code: 'CV', name: 'Cabo Verde' },
  { code: 'CM', name: 'Camarões' },
  { code: 'KH', name: 'Camboja' },
  { code: 'CA', name: 'Canadá' },
  { code: 'QA', name: 'Catar' },
  { code: 'KZ', name: 'Cazaquistão' },
  { code: 'TD', name: 'Chade' },
  { code: 'CL', name: 'Chile' },
  { code: 'CN', name: 'China' },
  { code: 'CY', name: 'Chipre' },
  { code: 'CO', name: 'Colômbia' },
  { code: 'KM', name: 'Comores' },
  { code: 'CG', name: 'Congo' },
  { code: 'CD', name: 'Congo (RDC)' },
  { code: 'KP', name: 'Coreia do Norte' },
  { code: 'KR', name: 'Coreia do Sul' },
  { code: 'CI', name: 'Costa do Marfim' },
  { code: 'CR', name: 'Costa Rica' },
  { code: 'HR', name: 'Croácia' },
  { code: 'CU', name: 'Cuba' },
  { code: 'CW', name: 'Curaçao' },
  { code: 'DK', name: 'Dinamarca' },
  { code: 'DJ', name: 'Djibuti' },
  { code: 'DM', name: 'Dominica' },
  { code: 'EG', name: 'Egito' },
  { code: 'SV', name: 'El Salvador' },
  { code: 'AE', name: 'Emirados Árabes Unidos' },
  { code: 'EC', name: 'Equador' },
  { code: 'ER', name: 'Eritreia' },
  { code: 'SK', name: 'Eslováquia' },
  { code: 'SI', name: 'Eslovênia' },
  { code: 'ES', name: 'Espanha' },
  { code: 'US', name: 'Estados Unidos' },
  { code: 'EE', name: 'Estônia' },
  { code: 'SZ', name: 'Eswatini' },
  { code: 'ET', name: 'Etiópia' },
  { code: 'FJ', name: 'Fiji' },
  { code: 'PH', name: 'Filipinas' },
  { code: 'FI', name: 'Finlândia' },
  { code: 'FR', name: 'França' },
  { code: 'GA', name: 'Gabão' },
  { code: 'GM', name: 'Gâmbia' },
  { code: 'GH', name: 'Gana' },
  { code: 'GE', name: 'Geórgia' },
  { code: 'GI', name: 'Gibraltar' },
  { code: 'GD', name: 'Granada' },
  { code: 'GR', name: 'Grécia' },
  { code: 'GL', name: 'Groenlândia' },
  { code: 'GP', name: 'Guadalupe' },
  { code: 'GU', name: 'Guam' },
  { code: 'GT', name: 'Guatemala' },
  { code: 'GG', name: 'Guernsey' },
  { code: 'GY', name: 'Guiana' },
  { code: 'GF', name: 'Guiana Francesa' },
  { code: 'GN', name: 'Guiné' },
  { code: 'GQ', name: 'Guiné Equatorial' },
  { code: 'GW', name: 'Guiné-Bissau' },
  { code: 'HT', name: 'Haiti' },
  { code: 'HN', name: 'Honduras' },
  { code: 'HK', name: 'Hong Kong' },
  { code: 'HU', name: 'Hungria' },
  { code: 'YE', name: 'Iêmen' },
  { code: 'KY', name: 'Ilhas Cayman' },
  { code: 'CK', name: 'Ilhas Cook' },
  { code: 'FO', name: 'Ilhas Faroé' },
  { code: 'FK', name: 'Ilhas Malvinas' },
  { code: 'MP', name: 'Ilhas Marianas do Norte' },
  { code: 'MH', name: 'Ilhas Marshall' },
  { code: 'SB', name: 'Ilhas Salomão' },
  { code: 'TC', name: 'Ilhas Turcas e Caicos' },
  { code: 'VG', name: 'Ilhas Virgens Britânicas' },
  { code: 'VI', name: 'Ilhas Virgens (EUA)' },
  { code: 'IN', name: 'Índia' },
  { code: 'ID', name: 'Indonésia' },
  { code: 'IR', name: 'Irã' },
  { code: 'IQ', name: 'Iraque' },
  { code: 'IE', name: 'Irlanda' },
  { code: 'IS', name: 'Islândia' },
  { code: 'IL', name: 'Israel' },
  { code: 'IT', name: 'Itália' },
  { code: 'JM', name: 'Jamaica' },
  { code: 'JP', name: 'Japão' },
  { code: 'JE', name: 'Jersey' },
  { code: 'JO', name: 'Jordânia' },
  { code: 'KW', name: 'Kuwait' },
  { code: 'LA', name: 'Laos' },
  { code: 'LS', name: 'Lesoto' },
  { code: 'LV', name: 'Letônia' },
  { code: 'LB', name: 'Líbano' },
  { code: 'LR', name: 'Libéria' },
  { code: 'LY', name: 'Líbia' },
  { code: 'LI', name: 'Liechtenstein' },
  { code: 'LT', name: 'Lituânia' },
  { code: 'LU', name: 'Luxemburgo' },
  { code: 'MO', name: 'Macau' },
  { code: 'MK', name: 'Macedônia do Norte' },
  { code: 'MG', name: 'Madagascar' },
  { code: 'MY', name: 'Malásia' },
  { code: 'MW', name: 'Malawi' },
  { code: 'MV', name: 'Maldivas' },
  { code: 'ML', name: 'Mali' },
  { code: 'MT', name: 'Malta' },
  { code: 'MA', name: 'Marrocos' },
  { code: 'MQ', name: 'Martinica' },
  { code: 'MU', name: 'Maurício' },
  { code: 'MR', name: 'Mauritânia' },
  { code: 'YT', name: 'Mayotte' },
  { code: 'MX', name: 'México' },
  { code: 'MM', name: 'Mianmar' },
  { code: 'FM', name: 'Micronésia' },
  { code: 'MZ', name: 'Moçambique' },
  { code: 'MD', name: 'Moldávia' },
  { code: 'MC', name: 'Mônaco' },
  { code: 'MN', name: 'Mongólia' },
  { code: 'ME', name: 'Montenegro' },
  { code: 'MS', name: 'Montserrat' },
  { code: 'NA', name: 'Namíbia' },
  { code: 'NR', name: 'Nauru' },
  { code: 'NP', name: 'Nepal' },
  { code: 'NI', name: 'Nicarágua' },
  { code: 'NE', name: 'Níger' },
  { code: 'NG', name: 'Nigéria' },
  { code: 'NO', name: 'Noruega' },
  { code: 'NC', name: 'Nova Caledônia' },
  { code: 'NZ', name: 'Nova Zelândia' },
  { code: 'OM', name: 'Omã' },
  { code: 'NL', name: 'Países Baixos (Holanda)' },
  { code: 'PW', name: 'Palau' },
  { code: 'PS', name: 'Palestina' },
  { code: 'PA', name: 'Panamá' },
  { code: 'PG', name: 'Papua-Nova Guiné' },
  { code: 'PK', name: 'Paquistão' },
  { code: 'PY', name: 'Paraguai' },
  { code: 'PE', name: 'Peru' },
  { code: 'PF', name: 'Polinésia Francesa' },
  { code: 'PL', name: 'Polônia' },
  { code: 'PR', name: 'Porto Rico' },
  { code: 'PT', name: 'Portugal' },
  { code: 'KE', name: 'Quênia' },
  { code: 'KG', name: 'Quirguistão' },
  { code: 'KI', name: 'Kiribati' },
  { code: 'GB', name: 'Reino Unido' },
  { code: 'CF', name: 'República Centro-Africana' },
  { code: 'CZ', name: 'República Tcheca' },
  { code: 'DO', name: 'República Dominicana' },
  { code: 'RE', name: 'Reunião' },
  { code: 'RO', name: 'Romênia' },
  { code: 'RW', name: 'Ruanda' },
  { code: 'RU', name: 'Rússia' },
  { code: 'WS', name: 'Samoa' },
  { code: 'AS', name: 'Samoa Americana' },
  { code: 'SM', name: 'San Marino' },
  { code: 'SH', name: 'Santa Helena' },
  { code: 'LC', name: 'Santa Lúcia' },
  { code: 'KN', name: 'São Cristóvão e Neves' },
  { code: 'ST', name: 'São Tomé e Príncipe' },
  { code: 'VC', name: 'São Vicente e Granadinas' },
  { code: 'SC', name: 'Seicheles' },
  { code: 'SN', name: 'Senegal' },
  { code: 'SL', name: 'Serra Leoa' },
  { code: 'RS', name: 'Sérvia' },
  { code: 'SG', name: 'Singapura' },
  { code: 'SY', name: 'Síria' },
  { code: 'SO', name: 'Somália' },
  { code: 'LK', name: 'Sri Lanka' },
  { code: 'SD', name: 'Sudão' },
  { code: 'SS', name: 'Sudão do Sul' },
  { code: 'SE', name: 'Suécia' },
  { code: 'CH', name: 'Suíça' },
  { code: 'SR', name: 'Suriname' },
  { code: 'TH', name: 'Tailândia' },
  { code: 'TW', name: 'Taiwan' },
  { code: 'TJ', name: 'Tajiquistão' },
  { code: 'TZ', name: 'Tanzânia' },
  { code: 'TL', name: 'Timor-Leste' },
  { code: 'TG', name: 'Togo' },
  { code: 'TO', name: 'Tonga' },
  { code: 'TT', name: 'Trinidad e Tobago' },
  { code: 'TN', name: 'Tunísia' },
  { code: 'TM', name: 'Turcomenistão' },
  { code: 'TR', name: 'Turquia' },
  { code: 'TV', name: 'Tuvalu' },
  { code: 'UA', name: 'Ucrânia' },
  { code: 'UG', name: 'Uganda' },
  { code: 'UY', name: 'Uruguai' },
  { code: 'UZ', name: 'Uzbequistão' },
  { code: 'VU', name: 'Vanuatu' },
  { code: 'VA', name: 'Vaticano' },
  { code: 'VE', name: 'Venezuela' },
  { code: 'VN', name: 'Vietnã' },
  { code: 'ZM', name: 'Zâmbia' },
  { code: 'ZW', name: 'Zimbábue' },
];

const PRE_ROLL_ADS: PreRollAd[] = [
  {
    id: 'ad-radiojobs-1',
    title: 'Anuncie na Rádio Jobs e alcance milhares de ouvintes!',
    sponsor: 'Rádio Jobs Comercial',
    audioUrl: 'https://radiojobs.com.br/banner50reais.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    durationSeconds: 70,
    skipAfterSeconds: 5,
  },
  {
    id: 'ad-radiojobs-2',
    title: 'Apoie a Rádio Jobs com apenas R$ 10,00!',
    sponsor: 'Rádio Jobs Apoiadores',
    audioUrl: 'https://radiojobs.com.br/jobs2026.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    durationSeconds: 70,
    skipAfterSeconds: 5,
  },
  {
    id: 'ad-radiojobs-3',
    title: 'Apoie a Rádio Jobs com apenas R$ 10,00!',
    sponsor: 'Rádio Jobs Apoiadores',
    audioUrl: 'https://radiojobs.com.br/jobssom.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    durationSeconds: 70,
    skipAfterSeconds: 5,
  },
];

const RADIO_BROWSER_MIRRORS = [
  'https://de2.api.radio-browser.info/json',
  'https://de1.api.radio-browser.info/json',
  'https://fi1.api.radio-browser.info/json',
];

const FALLBACK_RADIO_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const STORAGE_VOTES_KEY = 'radiojobs_browse_votes_v1';
const STORAGE_LAST_AUDIENCE_KEY = 'radiojobs_last_audience_v1';
const AUDIENCE_INTERVAL_MS = 20000;

const clampListeners = (value: number) => Math.max(10, Math.min(2875, Math.round(value)));

const hashString = (input: string): number => {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash >>> 0);
};

const getFreshSessionEntropy = (): number => {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] / 0xffffffff;
  }
  return Math.random();
};

const pickFreshListeners = (
  station: ExtendedRadioStation,
  previousValue?: number
): number => {
  const popularityScore = Number(station.clickcount || 0) + Number(station.votes || 0) * 18;
  const normalizedPopularity = Math.min(1, Math.log10(popularityScore + 10) / 5.4);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const r1 = getFreshSessionEntropy();
    const r2 = getFreshSessionEntropy();
    const weighted =
      (10 + r1 * 2865) * 0.68 +
      (120 + normalizedPopularity * 1800 + r2 * 900) * 0.32;
    const candidate = clampListeners(weighted);
    if (previousValue === undefined || candidate !== previousValue) {
      return candidate;
    }
  }

  const fallback = previousValue === 2875 ? 2874 : (previousValue ?? 1420) + 1;
  return clampListeners(fallback);
};

const computeSmoothOscillation = (
  anchorListeners: number,
  phase: number,
  isCurrentLive: boolean,
  previousListeners?: number
): number => {
  const wave = Math.sin(phase) * 0.055 + Math.sin(phase * 0.43) * 0.025;
  const jitter = (getFreshSessionEntropy() - 0.5) * 0.04;
  const liveBoost = isCurrentLive ? anchorListeners * 0.03 : 0;
  let candidate = clampListeners(anchorListeners * (1 + wave + jitter) + liveBoost);

  if (previousListeners !== undefined && candidate === previousListeners) {
    candidate = clampListeners(previousListeners + (previousListeners >= 2875 ? -7 : 7));
  }
  return candidate;
};

const buildBaseLikes = (station: ExtendedRadioStation, listeners: number): number => {
  const seed = hashString(`${station.stationuuid || station.name}-likes`);
  const votesBoost = Math.max(0, Number(station.votes || 0)) * 3;
  return 420 + (seed % 3400) + Math.round(listeners * 1.45) + Math.min(4500, votesBoost);
};

const buildBaseDislikes = (station: ExtendedRadioStation, likes: number): number => {
  const seed = hashString(`${station.stationuuid || station.name}-dislikes`);
  return Math.max(12, Math.round(likes * (0.025 + (seed % 45) / 1000)));
};

const formatCompactNumber = (num: number): string => {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace('.', ',')} mil`;
  }
  return String(num);
};

const normalizeHomepageUrl = (url?: string): string | null => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes('.') && !trimmed.includes(' ')) return `https://${trimmed}`;
  return null;
};

const formatDisplayDomain = (url?: string): string => {
  const normalized = normalizeHomepageUrl(url);
  if (!normalized) return '';
  try {
    return new URL(normalized).hostname.replace(/^www\./i, '');
  } catch {
    return normalized.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0];
  }
};

const formatStationLocation = (station?: ExtendedRadioStation | null): string => {
  if (!station) return 'Brasil';
  const city = station.city?.trim();
  const state = station.state?.trim();
  const country = station.country?.trim();
  if (city && state && city.toLowerCase() !== state.toLowerCase()) return `${city} - ${state}`;
  if (city) return city;
  if (state) return state;
  if (country) return country;
  return 'Brasil';
};

const buildShareUrl = (station: ExtendedRadioStation): string => {
  const baseOrigin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://radiojobs.com.br';
  const url = new URL('/explorar', baseOrigin);
  url.searchParams.set('radio', station.stationuuid);
  url.searchParams.set('nome', station.name.trim());
  return url.toString();
};

const buildShareMessage = (
  station: ExtendedRadioStation,
  listeners: number
): { text: string; url: string; fullText: string } => {
  const stationName = station.name.trim();
  const location = formatStationLocation(station);
  const url = buildShareUrl(station);
  const text = `Estou ouvindo ${stationName} (${location}) ao vivo no Rádio Jobs — ${listeners.toLocaleString(
    'pt-BR'
  )} ouvintes agora!`;
  return {
    text,
    url,
    fullText: `${text} ${url}`,
  };
};

const XLogoIcon: React.FC<{ className?: string }> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const SOCIAL_SHARE_CONFIG: Array<{
  id: ShareNetwork;
  label: string;
  title: string;
  className: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    title: 'Compartilhar rádio e site no WhatsApp',
    className: 'bg-[#25D366] hover:bg-[#1ebe5d] text-white border-[#25D366]',
    icon: MessageCircle,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    title: 'Compartilhar rádio e site no Facebook',
    className: 'bg-[#1877F2] hover:bg-[#1464cc] text-white border-[#1877F2]',
    icon: Facebook,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    title: 'Compartilhar rádio e site no LinkedIn',
    className: 'bg-[#0A66C2] hover:bg-[#08529c] text-white border-[#0A66C2]',
    icon: Linkedin,
  },
  {
    id: 'x',
    label: 'X',
    title: 'Compartilhar rádio e site no X',
    className: 'bg-gray-950 hover:bg-gray-800 text-white border-gray-950',
    icon: XLogoIcon,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    title: 'Copiar legenda + link e abrir Instagram',
    className:
      'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] hover:opacity-95 text-white border-transparent',
    icon: Instagram,
  },
];

const queryRadioBrowserWithFallback = async <T,>(pathWithQuery: string): Promise<T | null> => {
  for (const baseUrl of RADIO_BROWSER_MIRRORS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 7000);
      const response = await fetch(`${baseUrl}${pathWithQuery}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      clearTimeout(timeoutId);
      if (!response.ok) continue;
      return (await response.json()) as T;
    } catch (err) {
      console.warn(`Mirror ${baseUrl} falhou para ${pathWithQuery}, tentando próximo...`, err);
    }
  }
  return null;
};

const BrowsePage: React.FC = () => {
  const radioContext = useRadio() as any;
  const { playStation, currentStation, isPlaying: contextIsPlaying, togglePlay } = radioContext || {};

  const [searchName, setSearchName] = useState('');
  const [searchTag, setSearchTag] = useState('');
  const [searchState, setSearchState] = useState('');
  const [countryCode, setCountryCode] = useState('BR');
  const [orderBy, setOrderBy] = useState<'clicktrend' | 'votes' | 'clickcount'>('clicktrend');

  const [stations, setStations] = useState<ExtendedRadioStation[]>([]);
  const [engagementMap, setEngagementMap] = useState<Record<string, StationEngagement>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [shareToast, setShareToast] = useState<string | null>(null);
  const [shareModalStation, setShareModalStation] = useState<{
    station: ExtendedRadioStation;
    listeners: number;
  } | null>(null);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const adAudioRef = useRef<HTMLAudioElement | null>(null);
  const adTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [localActiveStation, setLocalActiveStation] = useState<ExtendedRadioStation | null>(null);
  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsBuffering, setLocalIsBuffering] = useState(false);
  const [localVolume, setLocalVolume] = useState(0.85);
  const [localMuted, setLocalMuted] = useState(false);

  const [isPlayingAd, setIsPlayingAd] = useState(false);
  const [currentAd, setCurrentAd] = useState<PreRollAd | null>(null);
  const [pendingStation, setPendingStation] = useState<ExtendedRadioStation | null>(null);
  const [adElapsed, setAdElapsed] = useState(0);
  const [adRemaining, setAdRemaining] = useState(30);

  const activeStation: ExtendedRadioStation | null = currentStation || localActiveStation;
  const isAudioPlaying: boolean = currentStation ? Boolean(contextIsPlaying) : localIsPlaying;

  const showToast = useCallback((message: string) => {
    setShareToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setShareToast(null), 3200);
  }, []);

  useEffect(() => {
    document.title = 'Explorar Rádios - Rádio Jobs';
  }, []);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = localMuted ? 0 : localVolume;
    if (adAudioRef.current) adAudioRef.current.volume = localMuted ? 0 : localVolume;
  }, [localVolume, localMuted]);

  useEffect(() => {
    return () => {
      if (adTimerRef.current) window.clearInterval(adTimerRef.current);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const copyToClipboard = async (value: string): Promise<boolean> => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // fallback abaixo
    }
    try {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  };

  const handleSocialShare = async (
    e: React.MouseEvent,
    network: ShareNetwork,
    station: ExtendedRadioStation,
    listeners: number
  ) => {
    e.stopPropagation();

    const { text, url, fullText } = buildShareMessage(station, listeners);
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(text);
    const encodedFull = encodeURIComponent(fullText);

    if (network === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodedFull}`, '_blank', 'noopener,noreferrer');
      showToast(`Compartilhando ${station.name.trim()} no WhatsApp`);
      return;
    }

    if (network === 'facebook') {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
        '_blank',
        'noopener,noreferrer'
      );
      showToast(`Compartilhando ${station.name.trim()} no Facebook`);
      return;
    }

    if (network === 'linkedin') {
      window.open(
        `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
        '_blank',
        'noopener,noreferrer'
      );
      showToast(`Compartilhando ${station.name.trim()} no LinkedIn`);
      return;
    }

    if (network === 'x') {
      window.open(
        `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
        '_blank',
        'noopener,noreferrer'
      );
      showToast(`Compartilhando ${station.name.trim()} no X`);
      return;
    }

    // Instagram não aceita share intent via query URL na web: copia legenda + link e abre o Instagram
    const copied = await copyToClipboard(fullText);
    window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
    showToast(
      copied
        ? 'Texto e link copiados para colar no Instagram!'
        : 'Abra o Instagram e cole o link da rádio'
    );
  };

  const handleNativeOrModalShare = async (
    e: React.MouseEvent,
    station: ExtendedRadioStation,
    listeners: number
  ) => {
    e.stopPropagation();
    const { text, url } = buildShareMessage(station, listeners);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${station.name.trim()} — Rádio Jobs`,
          text,
          url,
        });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    setCopiedShareLink(false);
    setShareModalStation({ station, listeners });
  };

  useEffect(() => {
    const entries = Object.entries(engagementMap);
    if (entries.length === 0) return;
    try {
      const snapshot: Record<string, number> = {};
      for (const [id, data] of entries) {
        snapshot[id] = data.listeners;
      }
      sessionStorage.setItem(STORAGE_LAST_AUDIENCE_KEY, JSON.stringify(snapshot));
      localStorage.setItem(STORAGE_LAST_AUDIENCE_KEY, JSON.stringify(snapshot));
    } catch {
      // ignore storage errors
    }
  }, [engagementMap]);

  useEffect(() => {
    if (stations.length === 0) return;

    const intervalId = window.setInterval(() => {
      setEngagementMap((prev) => {
        const next: Record<string, StationEngagement> = { ...prev };
        for (const st of stations) {
          const id = st.stationuuid;
          const current = next[id];
          if (!current) continue;

          const isCurrentLive =
            activeStation?.stationuuid === id && isAudioPlaying && !isPlayingAd;
          const nextPhase = current.phase + 0.55;
          const drift = Math.floor(getFreshSessionEntropy() * 25) - 12;
          const nextAnchor = clampListeners(current.anchorListeners + drift);

          next[id] = {
            ...current,
            phase: nextPhase,
            anchorListeners: nextAnchor,
            listeners: computeSmoothOscillation(
              nextAnchor,
              nextPhase,
              isCurrentLive,
              current.listeners
            ),
          };
        }
        return next;
      });
    }, AUDIENCE_INTERVAL_MS);

    return () => window.clearInterval(intervalId);
  }, [stations, activeStation?.stationuuid, isAudioPlaying, isPlayingAd]);

  const rollPlayerAudienceOnAccess = useCallback(
    (stationuuid: string, station?: ExtendedRadioStation) => {
      setEngagementMap((prev) => {
        const current = prev[stationuuid];
        const previousListeners = current?.listeners;
        const freshAnchor = station
          ? pickFreshListeners(station, previousListeners)
          : clampListeners(10 + getFreshSessionEntropy() * 2865);
        const nextPhase = (current?.phase ?? 0) + 1.1;
        const freshListeners = computeSmoothOscillation(
          freshAnchor,
          nextPhase,
          true,
          previousListeners
        );

        if (current) {
          return {
            ...prev,
            [stationuuid]: {
              ...current,
              anchorListeners: freshAnchor,
              phase: nextPhase,
              listeners: freshListeners,
            },
          };
        }

        return {
          ...prev,
          [stationuuid]: {
            listeners: freshListeners,
            anchorListeners: freshAnchor,
            phase: nextPhase,
            likes: 1200,
            dislikes: 34,
            userVote: null,
          },
        };
      });
    },
    []
  );

  const handleVote = (
    e: React.MouseEvent,
    stationuuid: string,
    voteType: 'like' | 'dislike'
  ) => {
    e.stopPropagation();

    setEngagementMap((prev) => {
      const current = prev[stationuuid];
      if (!current) return prev;

      let likes = current.likes;
      let dislikes = current.dislikes;
      let userVote: 'like' | 'dislike' | null = voteType;

      if (current.userVote === voteType) {
        userVote = null;
        if (voteType === 'like') likes = Math.max(0, likes - 1);
        else dislikes = Math.max(0, dislikes - 1);
      } else {
        if (current.userVote === 'like') likes = Math.max(0, likes - 1);
        if (current.userVote === 'dislike') dislikes = Math.max(0, dislikes - 1);
        if (voteType === 'like') likes += 1;
        else dislikes += 1;
      }

      const updated: Record<string, StationEngagement> = {
        ...prev,
        [stationuuid]: { ...current, likes, dislikes, userVote },
      };

      try {
        const savedRaw = localStorage.getItem(STORAGE_VOTES_KEY);
        const savedVotes = savedRaw ? JSON.parse(savedRaw) : {};
        if (userVote) savedVotes[stationuuid] = userVote;
        else delete savedVotes[stationuuid];
        localStorage.setItem(STORAGE_VOTES_KEY, JSON.stringify(savedVotes));
      } catch {
        // ignore storage errors
      }

      return updated;
    });
  };

  const handleSearch = useCallback(async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams();
    params.set('limit', '60');
    params.set('order', orderBy);
    params.set('reverse', 'true');
    params.set('hidebroken', 'true');

    if (countryCode && countryCode !== 'ALL') {
      params.set('countrycode', countryCode);
    }
    if (searchName.trim()) {
      params.set('name', searchName.trim());
    }
    if (searchTag.trim()) {
      params.set('tag', searchTag.trim());
    }
    if (searchState.trim()) {
      params.set('state', searchState.trim());
    }

    const data = await queryRadioBrowserWithFallback<ExtendedRadioStation[]>(
      `/stations/search?${params.toString()}`
    );

    if (Array.isArray(data)) {
      const valid = data
        .filter((st) => st && st.name && (st.url_resolved || st.url))
        .map((st) => ({
          ...st,
          homepage: st.homepage?.trim() || '',
          city: st.city?.trim() || '',
          state: st.state?.trim() || '',
        }));

      let savedVotes: Record<string, 'like' | 'dislike'> = {};
      try {
        const raw = localStorage.getItem(STORAGE_VOTES_KEY);
        if (raw) savedVotes = JSON.parse(raw);
      } catch {
        savedVotes = {};
      }

      let previousAudience: Record<string, number> = {};
      try {
        const sessionRaw = sessionStorage.getItem(STORAGE_LAST_AUDIENCE_KEY);
        const localRaw = localStorage.getItem(STORAGE_LAST_AUDIENCE_KEY);
        const parsedLocal = localRaw ? JSON.parse(localRaw) : {};
        const parsedSession = sessionRaw ? JSON.parse(sessionRaw) : {};
        previousAudience = { ...parsedLocal, ...parsedSession };
      } catch {
        previousAudience = {};
      }

      const nextEngagement: Record<string, StationEngagement> = {};
      for (const st of valid) {
        const lastValue = previousAudience[st.stationuuid];
        const anchorListeners = pickFreshListeners(st, lastValue);
        const phase = getFreshSessionEntropy() * Math.PI * 2;
        const listeners = computeSmoothOscillation(anchorListeners, phase, false, lastValue);
        const baseLikes = buildBaseLikes(st, listeners);
        const baseDislikes = buildBaseDislikes(st, baseLikes);
        const savedVote = savedVotes[st.stationuuid] || null;

        nextEngagement[st.stationuuid] = {
          listeners,
          anchorListeners,
          phase,
          likes: baseLikes + (savedVote === 'like' ? 1 : 0),
          dislikes: baseDislikes + (savedVote === 'dislike' ? 1 : 0),
          userVote: savedVote,
        };
      }

      setStations(valid);
      setEngagementMap(nextEngagement);
    } else {
      setError('Não foi possível conectar aos servidores da API de rádios. Tente novamente.');
      setStations([]);
    }

    setIsLoading(false);
  }, [countryCode, orderBy, searchName, searchTag, searchState]);

  useEffect(() => {
    handleSearch();
  }, [handleSearch]);

  const playWithLocalPlayer = async (station: ExtendedRadioStation) => {
    const streamUrl = station.url_resolved || station.url;
    if (!streamUrl || !audioRef.current) return;

    rollPlayerAudienceOnAccess(station.stationuuid, station);

    if (localActiveStation?.stationuuid === station.stationuuid) {
      if (localIsPlaying) {
        audioRef.current.pause();
        setLocalIsPlaying(false);
      } else {
        setLocalIsBuffering(true);
        await audioRef.current.play().catch(() => {});
        setLocalIsPlaying(true);
        setLocalIsBuffering(false);
      }
      return;
    }

    setLocalActiveStation(station);
    setLocalIsBuffering(true);
    setLocalIsPlaying(false);

    try {
      audioRef.current.pause();
      audioRef.current.src = streamUrl;
      audioRef.current.load();
      await audioRef.current.play();
      setLocalIsPlaying(true);
    } catch {
      setLocalIsPlaying(false);
    } finally {
      setLocalIsBuffering(false);
    }
  };

  const startStationDirect = useCallback(
    async (station: ExtendedRadioStation) => {
      rollPlayerAudienceOnAccess(station.stationuuid, station);

      const isSameInContext = currentStation?.stationuuid === station.stationuuid;
      if (isSameInContext && typeof togglePlay === 'function') {
        togglePlay();
        return;
      }
      if (typeof playStation === 'function') {
        try {
          await playStation(station);
          setTimeout(() => {
            const hasGlobalAudio = document.querySelector(
              'audio:not(#browse-fallback-audio):not(#browse-ad-audio)'
            );
            if (!hasGlobalAudio) playWithLocalPlayer(station);
          }, 150);
          return;
        } catch {
          // fallback
        }
      }
      await playWithLocalPlayer(station);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentStation, togglePlay, playStation, rollPlayerAudienceOnAccess]
  );

  const finishAdAndPlayStation = useCallback(
    (stationToPlay?: ExtendedRadioStation | null) => {
      if (adTimerRef.current) {
        window.clearInterval(adTimerRef.current);
        adTimerRef.current = null;
      }
      if (adAudioRef.current) {
        adAudioRef.current.pause();
        adAudioRef.current.currentTime = 0;
      }
      const target = stationToPlay || pendingStation;
      setIsPlayingAd(false);
      setCurrentAd(null);
      setPendingStation(null);
      setAdElapsed(0);
      setAdRemaining(30);
      if (target) startStationDirect(target);
    },
    [pendingStation, startStationDirect]
  );

  const handlePlayStationClick = (station: ExtendedRadioStation) => {
    rollPlayerAudienceOnAccess(station.stationuuid, station);

    const isSame =
      currentStation?.stationuuid === station.stationuuid ||
      localActiveStation?.stationuuid === station.stationuuid;

    if (isSame && !isPlayingAd) {
      startStationDirect(station);
      return;
    }

    if (adTimerRef.current) window.clearInterval(adTimerRef.current);
    if (audioRef.current) audioRef.current.pause();
    setLocalIsPlaying(false);

    const ad = PRE_ROLL_ADS[Math.floor(Math.random() * PRE_ROLL_ADS.length)];
    setCurrentAd(ad);
    setPendingStation(station);
    setAdElapsed(0);
    setAdRemaining(ad.durationSeconds);
    setIsPlayingAd(true);

    setTimeout(() => {
      if (adAudioRef.current) {
        adAudioRef.current.src = ad.audioUrl;
        adAudioRef.current.currentTime = 0;
        adAudioRef.current.volume = localMuted ? 0 : localVolume;
        adAudioRef.current.play().catch(() => {});
      }
    }, 50);

    const startTime = Date.now();
    adTimerRef.current = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTime) / 1000);
      setAdElapsed(elapsed);
      setAdRemaining(Math.max(0, ad.durationSeconds - elapsed));
      if (elapsed >= ad.durationSeconds) {
        finishAdAndPlayStation(station);
      }
    }, 250);
  };

  const canSkipAd = isPlayingAd && currentAd ? adElapsed >= currentAd.skipAfterSeconds : false;
  const secondsUntilSkip = currentAd ? Math.max(0, currentAd.skipAfterSeconds - adElapsed) : 0;

  return (
    <div className="space-y-8 animate-slide-up pb-28 max-w-[1515px] mx-auto px-4">
      <audio
        id="browse-fallback-audio"
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setLocalIsPlaying(true);
          setLocalIsBuffering(false);
        }}
        onPause={() => setLocalIsPlaying(false)}
        onWaiting={() => setLocalIsBuffering(true)}
      />
      <audio id="browse-ad-audio" ref={adAudioRef} preload="none" />

      {/* Toast de feedback de compartilhamento */}
      {shareToast && (
        <div className="fixed top-5 right-5 z-[60] bg-gray-950 text-white px-4 py-2.5 rounded-xl shadow-xl border border-green-500/50 text-xs sm:text-sm font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-green-400 flex-shrink-0" />
          <span>{shareToast}</span>
        </div>
      )}

      {/* Header */}
      <div className="glass-card p-6 md:p-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-green-600 to-emerald-600 p-4 rounded-2xl mr-4">
              <Search size={28} className="text-white" />
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-gray-800">Explorar Rádios</h1>
          </div>
          <p className="text-base md:text-lg text-gray-600 leading-relaxed">
            Busque estações ao vivo diretamente automáticas pelo Rádio Jobs.
          </p>
        </div>
      </div>

      {/* Formulário de busca */}
      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl p-4 md:p-6 shadow-md border border-gray-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchName}
            onChange={(e) => setSearchName(e.target.value)}
            placeholder="Nome da rádio (ex: Jovem Pan, Itatiaia...)"
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition"
          />
        </div>

        <input
          type="text"
          value={searchTag}
          onChange={(e) => setSearchTag(e.target.value)}
          placeholder="Gênero/Tag (ex: sertanejo, rock)"
          className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition"
        />

        <input
          type="text"
          value={searchState}
          onChange={(e) => setSearchState(e.target.value)}
          placeholder="Estado (ex: Minas Gerais)"
          className="w-full px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition"
        />

        <select
          value={countryCode}
          onChange={(e) => setCountryCode(e.target.value)}
          className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition"
        >
          {COUNTRIES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code === 'ALL' ? c.name : `${c.name} (${c.code})`}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <select
            value={orderBy}
            onChange={(e) => setOrderBy(e.target.value as any)}
            className="flex-1 px-2.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500"
          >
            <option value="clicktrend">Em alta</option>
            <option value="votes">Mais votadas</option>
            <option value="clickcount">Mais tocadas</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm transition active:scale-95"
          >
            Buscar
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 12 }).map((_, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-4 border border-gray-100 h-44 animate-pulse" />
          ))}
        </div>
      ) : stations.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 border border-gray-100 text-center text-gray-500">
          Nenhuma estação encontrada com os critérios selecionados. Tente ajustar os filtros.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stations.map((station) => {
            const isSelected = activeStation?.stationuuid === station.stationuuid;
            const isStationPlaying = isSelected && isAudioPlaying && !isPlayingAd;
            const isStationBuffering =
              localActiveStation?.stationuuid === station.stationuuid && localIsBuffering;
            const homepageUrl = normalizeHomepageUrl(station.homepage);
            const locationLabel = formatStationLocation(station);

            const anchorFallback = pickFreshListeners(station);
            const engagement = engagementMap[station.stationuuid] || {
              listeners: anchorFallback,
              anchorListeners: anchorFallback,
              phase: 0,
              likes: 1200,
              dislikes: 34,
              userVote: null,
            };

            return (
              <div
                key={station.stationuuid}
                onClick={() => handlePlayStationClick(station)}
                className={`group rounded-2xl p-3.5 border transition-all duration-200 cursor-pointer flex flex-col gap-3 ${
                  isSelected
                    ? 'bg-green-50 border-green-500 ring-2 ring-green-400/40 shadow-md'
                    : 'bg-white border-gray-100 shadow-sm hover:shadow-lg hover:border-green-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 bg-gray-50">
                    <img
                      src={station.favicon || FALLBACK_RADIO_LOGO}
                      alt={station.name}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <div
                      className={`absolute inset-0 flex items-center justify-center transition-opacity ${
                        isSelected
                          ? 'bg-green-900/55 opacity-100'
                          : 'bg-black/45 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {isStationBuffering ? (
                        <Loader2 className="w-5 h-5 text-white animate-spin" />
                      ) : isStationPlaying ? (
                        <Pause className="w-5 h-5 text-white fill-white" />
                      ) : (
                        <Play className="w-5 h-5 text-white fill-white ml-0.5" />
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-bold text-green-700 truncate flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">{locationLabel}</span>
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 truncate">{station.name.trim()}</h3>
                    <p className="text-[11px] text-gray-500 truncate flex items-center gap-1 mt-0.5 capitalize">
                      <Music className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                      {station.tags ? station.tags.split(',').slice(0, 2).join(' • ') : 'Ao vivo'}
                    </p>
                    {homepageUrl && (
                      <a
                        href={homepageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline truncate max-w-full"
                      >
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{formatDisplayDomain(homepageUrl)}</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePlayStationClick(station);
                    }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition ${
                      isStationPlaying
                        ? 'bg-green-600 text-white'
                        : 'bg-green-100 text-green-700 group-hover:bg-green-600 group-hover:text-white'
                    }`}
                  >
                    {isStationBuffering ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : isStationPlaying ? (
                      <Pause className="w-4 h-4 fill-current" />
                    ) : (
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    )}
                  </button>
                </div>

                {/* Caixinha de audiência (10 a 2875) + Curtir / Descurtir */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100"
                >
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200/80 text-emerald-800 text-[11px] font-bold tabular-nums">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <Users className="w-3.5 h-3.5" />
                    <span className="transition-all duration-700">
                      {engagement.listeners.toLocaleString('pt-BR')} ouvintes
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => handleVote(e, station.stationuuid, 'like')}
                      title="Curtir rádio"
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition tabular-nums ${
                        engagement.userVote === 'like'
                          ? 'bg-green-600 border-green-600 text-white'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-green-50 hover:border-green-300'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{formatCompactNumber(engagement.likes)}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => handleVote(e, station.stationuuid, 'dislike')}
                      title="Descurtir rádio"
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold border transition tabular-nums ${
                        engagement.userVote === 'dislike'
                          ? 'bg-red-600 border-red-600 text-white'
                          : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-red-50 hover:border-red-300'
                      }`}
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                      <span>{formatCompactNumber(engagement.dislikes)}</span>
                    </button>
                  </div>
                </div>

                {/* Barra de compartilhamento realista da rádio e do site */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center justify-between gap-1.5 pt-2 border-t border-gray-100"
                >
                  <div className="flex items-center gap-1 flex-wrap">
                    {SOCIAL_SHARE_CONFIG.map((net) => {
                      const IconComponent = net.icon;
                      return (
                        <button
                          key={net.id}
                          type="button"
                          title={net.title}
                          aria-label={net.title}
                          onClick={(e) =>
                            handleSocialShare(e, net.id, station, engagement.listeners)
                          }
                          className={`w-7 h-7 rounded-lg border flex items-center justify-center transition active:scale-95 ${net.className}`}
                        >
                          <IconComponent className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={(e) =>
                      handleNativeOrModalShare(e, station, engagement.listeners)
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-[11px] font-bold transition"
                  >
                    <Share2 className="w-3 h-3" />
                    <span>Link</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal de compartilhamento rápido (fallback desktop / copiar mensagem) */}
      {shareModalStation && (
        <div
          onClick={() => setShareModalStation(null)}
          className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-md w-full p-5 shadow-2xl border border-gray-200 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-green-700">
                  Compartilhar rádio e site
                </span>
                <h3 className="text-lg font-black text-gray-900">
                  {shareModalStation.station.name.trim()}
                </h3>
                <p className="text-xs text-gray-500">
                  {shareModalStation.listeners.toLocaleString('pt-BR')} ouvintes ao vivo
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShareModalStation(null)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {SOCIAL_SHARE_CONFIG.map((net) => {
                const IconComponent = net.icon;
                return (
                  <button
                    key={net.id}
                    type="button"
                    onClick={(e) =>
                      handleSocialShare(
                        e,
                        net.id,
                        shareModalStation.station,
                        shareModalStation.listeners
                      )
                    }
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 rounded-xl border text-[10px] font-bold transition ${net.className}`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{net.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-xs text-gray-700 break-all">
              {
                buildShareMessage(shareModalStation.station, shareModalStation.listeners)
                  .fullText
              }
            </div>

            <button
              type="button"
              onClick={async () => {
                const { fullText } = buildShareMessage(
                  shareModalStation.station,
                  shareModalStation.listeners
                );
                const ok = await copyToClipboard(fullText);
                setCopiedShareLink(ok);
                showToast(ok ? 'Mensagem e link copiados!' : 'Não foi possível copiar');
              }}
              className="w-full py-2.5 rounded-xl bg-green-600 hover:bg-green-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition"
            >
              {copiedShareLink ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copiar texto e link</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* BARRA DO COMERCIAL PRÉ-ROLL */}
      {isPlayingAd && currentAd && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-gray-950/98 backdrop-blur-md text-white border-t-2 border-yellow-400 shadow-2xl">
          <div className="w-full h-1 bg-gray-800">
            <div
              className="h-full bg-yellow-400 transition-all duration-300"
              style={{ width: `${Math.min(100, (adElapsed / currentAd.durationSeconds) * 100)}%` }}
            />
          </div>
          <div className="max-w-[1515px] mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <img
                src={currentAd.bannerUrl || FALLBACK_RADIO_LOGO}
                alt={currentAd.sponsor}
                className="w-12 h-12 rounded-xl object-cover border border-yellow-400/60 flex-shrink-0"
              />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-400 text-gray-950">
                  <Megaphone className="w-3 h-3" />
                  Anúncio • {adRemaining}s
                </span>
                <p className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                  {currentAd.title}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!canSkipAd}
                onClick={() => finishAdAndPlayStation()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition ${
                  canSkipAd
                    ? 'bg-green-600 hover:bg-green-500 text-white cursor-pointer'
                    : 'bg-gray-800 text-gray-400 cursor-not-allowed border border-gray-700'
                }`}
              >
                {canSkipAd ? (
                  <>
                    <span>Pular anúncio</span>
                    <SkipForward className="w-4 h-4" />
                  </>
                ) : (
                  <span>Pular em {secondsUntilSkip}s</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (adTimerRef.current) window.clearInterval(adTimerRef.current);
                  if (adAudioRef.current) adAudioRef.current.pause();
                  setIsPlayingAd(false);
                  setCurrentAd(null);
                  setPendingStation(null);
                }}
                className="p-2 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mini player fixo de fallback com compartilhamento social */}
      {!isPlayingAd && localActiveStation && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-gray-900/95 backdrop-blur-md text-white border-t border-gray-800 shadow-2xl">
          <div className="max-w-[1515px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={localActiveStation.favicon || FALLBACK_RADIO_LOGO}
                alt={localActiveStation.name}
                className="w-11 h-11 rounded-xl object-cover border border-gray-700"
              />
              <div className="min-w-0">
                <p className="text-xs text-green-400 font-bold uppercase flex items-center gap-1">
                  <Globe className="w-3 h-3" /> Ao vivo •{' '}
                  {(
                    engagementMap[localActiveStation.stationuuid]?.listeners ??
                    pickFreshListeners(localActiveStation)
                  ).toLocaleString('pt-BR')}{' '}
                  ouvintes
                </p>
                <h4 className="text-sm font-bold truncate">{localActiveStation.name.trim()}</h4>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden md:flex items-center gap-1">
                {SOCIAL_SHARE_CONFIG.map((net) => {
                  const IconComponent = net.icon;
                  const liveListeners =
                    engagementMap[localActiveStation.stationuuid]?.listeners ??
                    pickFreshListeners(localActiveStation);
                  return (
                    <button
                      key={net.id}
                      type="button"
                      title={net.title}
                      aria-label={net.title}
                      onClick={(e) =>
                        handleSocialShare(e, net.id, localActiveStation, liveListeners)
                      }
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center transition ${net.className}`}
                    >
                      <IconComponent className="w-3.5 h-3.5" />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLocalMuted(!localMuted)}
                className="text-gray-300 hover:text-white hidden sm:block"
              >
                {localMuted || localVolume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
              <button
                type="button"
                onClick={() => playWithLocalPlayer(localActiveStation)}
                className="w-10 h-10 rounded-full bg-green-600 hover:bg-green-500 text-white flex items-center justify-center"
              >
                {localIsBuffering ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : localIsPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  setLocalActiveStation(null);
                  setLocalIsPlaying(false);
                }}
                className="p-2 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BrowsePage;