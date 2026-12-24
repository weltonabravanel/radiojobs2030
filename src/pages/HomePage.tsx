import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Radio,
  Heart,
  Globe,
  Headphones,
  TrendingUp,
  Star,
  X,
  Search,
  Disc,
  Music,
  MapPin,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Loader2,
  Check,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  Users,
  SkipForward,
  Megaphone,
  Trophy,
  RefreshCw,
  Share2,
  Copy,
  Download,
  Film,
  Shuffle,
  Maximize2,
  ListVideo,
  Clock,
} from 'lucide-react';
import StationList from '../components/StationList';
import { useRadio } from '../contexts/RadioContext';
import { fetchStations } from '../services/api';
import { RadioStation } from '../types/station';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';

interface ExtendedRadioStation extends RadioStation {
  homepage?: string;
  city?: string;
  state?: string;
  country?: string;
  nowPlaying?: string;
  currentTrack?: string;
  song?: string;
}

interface DeezerNowPlaying {
  trackId: number;
  title: string;
  artist: string;
  albumTitle: string;
  coverUrl: string;
  previewUrl?: string;
  queryUsed: string;
  fetchedAt: number;
}

interface DeezerChartTrack {
  id: number;
  rank: number;
  title: string;
  artist: string;
  albumTitle: string;
  genre?: string;
  coverUrl: string;
  previewUrl?: string;
  deezerLink?: string;
}

interface MusicClipItem {
  id: string;
  title: string;
  artist: string;
  genre: string;
  coverUrl: string;
  videoUrl: string;
  mediaType: 'video';
  sourceLabel: string;
}

interface PreRollAd {
  id: string;
  title: string;
  sponsor: string;
  audioUrl: string;
  bannerUrl?: string;
  clickUrl?: string;
  durationSeconds: number;
  skipAfterSeconds: number;
}

const PRE_ROLL_ADS: PreRollAd[] = [
  {
    id: 'ad-radiojobs-1',
    title: 'Anuncie na Rádio Jobs e alcance milhares de ouvintes!',
    sponsor: 'Rádio Jobs Comercial',
    audioUrl: 'https://radiojobs.com.br/banner50reais.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    clickUrl: 'https://www.radiojobs.com.br',
    durationSeconds: 120,
    skipAfterSeconds: 5,
  },
  {
    id: 'ad-radiojobs-2',
    title: 'Apoie a Rádio Jobs com apenas R$ 10,00!',
    sponsor: 'Rádio Jobs Apoiadores',
    audioUrl: 'https://radiojobs.com.br/jobs2026.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    clickUrl: 'https://www.radiojobs.com.br',
    durationSeconds: 120,
    skipAfterSeconds: 5,
  },
  {
    id: 'ad-radiojobs-3',
    title: 'Apoie a Rádio Jobs com apenas R$ 10,00!',
    sponsor: 'Rádio Jobs Apoiadores',
    audioUrl: 'https://radiojobs.com.br/jobssom.mp3',
    bannerUrl: 'https://radiojobs.com.br/marcajobs.jpeg',
    clickUrl: 'https://www.radiojobs.com.br',
    durationSeconds: 120,
    skipAfterSeconds: 5,
  },
];

const SITE_SHARE_URL = 'https://www.radiojobs.com.br';
const RADIOJOBS_BRAND_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const FALLBACK_RADIO_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const DONATION_QR_IMAGE_URL = 'https://radiojobs.com.br/qr2.png';
const SECTION_DISPLAY_COUNT = 12;

const CLIP_AUTO_SWITCH_SECONDS = 60; // Troca aleatória de clipe após 60 segundos
const QR_CODE_DELAY_SECONDS = 30 * 60; // Exibe o QR Code no player após 30 minutos (1800s)

const RECOMMENDATION_DURATION_SECONDS = 30;
const RECOMMENDATION_SKIP_AFTER_SECONDS = 5;

const MIN_LIVE_LISTENERS = 100;
const MAX_LIVE_LISTENERS = 4587;
const LISTENERS_UPDATE_INTERVAL_MS = 15 * 1000;

const TOP20_REFRESH_INTERVAL_MS = 60 * 1000;
const TOP20_HISTORY_STORAGE_KEY = 'radiojobs_top20_history_v3';

const TOP20_STYLE_QUERIES: { label: string; query: string }[] = [
  { label: 'Sertanejo', query: 'sertanejo universitario' },
  { label: 'Moda de Viola', query: 'sertanejo raiz viola' },
  { label: 'Pop', query: 'pop hits' },
  { label: 'Pop Brasil', query: 'pop brasil' },
  { label: 'Rock', query: 'rock classics' },
  { label: 'Rock Brasil', query: 'rock nacional brasil' },
  { label: 'Hard Rock', query: 'hard rock' },
  { label: 'Heavy Metal', query: 'heavy metal' },
  { label: 'Punk Rock', query: 'punk rock' },
  { label: 'Indie', query: 'indie rock' },
  { label: 'Alternativo', query: 'alternative rock' },
  { label: 'MPB', query: 'mpb brasil' },
  { label: 'Bossa Nova', query: 'bossa nova' },
  { label: 'Tropicália', query: 'tropicalia brasil' },
  { label: 'Pagode', query: 'pagode' },
  { label: 'Samba', query: 'samba raiz' },
  { label: 'Samba-Enredo', query: 'samba enredo carnaval' },
  { label: 'Forró', query: 'forro pe de serra' },
  { label: 'Piseiro', query: 'piseiro' },
  { label: 'Arrocha', query: 'arrocha brasil' },
  { label: 'Brega', query: 'brega romantico' },
  { label: 'Brega Funk', query: 'brega funk' },
  { label: 'Funk', query: 'funk brasil' },
  { label: 'Axé', query: 'axe bahia' },
  { label: 'Lambada', query: 'lambada brasil' },
  { label: 'Eletrônica', query: 'electronic dance' },
  { label: 'House', query: 'deep house' },
  { label: 'Techno', query: 'techno' },
  { label: 'Trance', query: 'trance music' },
  { label: 'Disco', query: 'disco 70s 80s' },
  { label: 'Synthwave', query: 'synthwave retro' },
  { label: 'Lo-Fi', query: 'lofi beats' },
  { label: 'Gospel', query: 'gospel worship' },
  { label: 'Louvor', query: 'louvor brasil' },
  { label: 'Reggae', query: 'reggae' },
  { label: 'Ska', query: 'ska music' },
  { label: 'Hip Hop', query: 'hip hop' },
  { label: 'Rap Brasil', query: 'rap nacional brasil' },
  { label: 'Trap', query: 'trap brasil' },
  { label: 'R&B', query: 'r&b soul' },
  { label: 'Soul', query: 'classic soul motown' },
  { label: 'Jazz', query: 'jazz lounge' },
  { label: 'Blues', query: 'blues guitar' },
  { label: 'Clássica', query: 'classical piano orchestra' },
  { label: 'Country', query: 'country hits' },
  { label: 'Folk', query: 'folk acoustic' },
  { label: 'Reggaeton', query: 'reggaeton latino' },
  { label: 'Salsa', query: 'salsa latina' },
  { label: 'Bachata', query: 'bachata' },
  { label: 'K-Pop', query: 'kpop hits' },
  { label: 'J-Pop', query: 'jpop anime' },
  { label: 'Afrobeat', query: 'afrobeats' },
];

const RADIO_BROWSER_MIRRORS = [
  'https://de2.api.radio-browser.info/json',
  'https://de1.api.radio-browser.info/json',
  'https://fi1.api.radio-browser.info/json',
];

const speakRecommendation = (text: string) => {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  } catch (err) {
    console.warn('Síntese de voz não suportada neste navegador:', err);
  }
};

const stopSpeaking = () => {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignora
  }
};

// Busca exclusivamente clipes em vídeo (musicVideo) de 30s via iTunes Search API
const fetchItunesMusicVideos = async (term: string, limit = 12): Promise<MusicClipItem[]> => {
  const countries = ['BR', 'US'];
  for (const country of countries) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 6500);
      const url = `https://itunes.apple.com/search?term=${encodeURIComponent(
        term
      )}&media=musicVideo&entity=musicVideo&country=${country}&limit=${limit}`;

      const res = await fetch(url, { signal: controller.signal });
      window.clearTimeout(timeoutId);
      if (!res.ok) continue;

      const data = await res.json();
      const results = Array.isArray(data?.results) ? data.results : [];

      const videos = results
        .filter((item: any) => item?.previewUrl && (item?.trackName || item?.artistName))
        .map((item: any, idx: number) => ({
          id: String(item.trackId || `${term}-${country}-${idx}`),
          title: String(item.trackName || 'Clipe Musical').trim(),
          artist: String(item.artistName || 'Artista').trim(),
          genre: String(item.primaryGenreName || term).trim(),
          coverUrl: String(
            item.artworkUrl100 || item.artworkUrl60 || FALLBACK_RADIO_LOGO
          ).replace('100x100bb', '600x600bb'),
          videoUrl: String(item.previewUrl),
          mediaType: 'video' as const,
          sourceLabel: `iTunes • 30s (${country})`,
        }));

      if (videos.length > 0) return videos;
    } catch {
      // Tenta próximo país
    }
  }
  return [];
};

const DEEZER_CACHE_TTL_MS = 1000 * 60 * 5;
const deezerMemoryCache = new Map<string, DeezerNowPlaying>();

const DEEZER_FALLBACK_QUERIES = [
  'sertanejo',
  'pop hits',
  'mpb',
  'rock',
  'pagode',
  'forro',
  'eletronica',
  'gospel',
  'reggae',
  'hip hop',
  'jazz',
  'bossa nova',
];

const queryDeezerJsonp = (query: string, limit = 10, index = 0): Promise<any[]> =>
  new Promise((resolve) => {
    const cleanQuery = query.trim();
    if (!cleanQuery) {
      resolve([]);
      return;
    }

    const callbackName = `deezerCb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const script = document.createElement('script');

    const cleanup = () => {
      try {
        delete (window as any)[callbackName];
      } catch {
        (window as any)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timeoutId = window.setTimeout(() => {
      cleanup();
      resolve([]);
    }, 6500);

    (window as any)[callbackName] = (payload: any) => {
      window.clearTimeout(timeoutId);
      cleanup();
      if (payload && Array.isArray(payload.data)) {
        resolve(payload.data);
      } else {
        resolve([]);
      }
    };

    const url = `https://api.deezer.com/search?q=${encodeURIComponent(
      cleanQuery
    )}&index=${Math.max(0, index)}&limit=${limit}&output=jsonp&callback=${callbackName}`;

    script.src = url;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timeoutId);
      cleanup();
      resolve([]);
    };

    document.body.appendChild(script);
  });

const fetchDeezerChartSampleJsonp = (): Promise<DeezerChartTrack[]> =>
  new Promise((resolve) => {
    const callbackName = `deezerChartCb_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const script = document.createElement('script');

    const cleanup = () => {
      try {
        delete (window as any)[callbackName];
      } catch {
        (window as any)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timeoutId = window.setTimeout(() => {
      cleanup();
      resolve([]);
    }, 7000);

    (window as any)[callbackName] = (payload: any) => {
      window.clearTimeout(timeoutId);
      cleanup();
      if (payload && Array.isArray(payload.data)) {
        const mapped: DeezerChartTrack[] = payload.data.slice(0, 20).map((item: any, idx: number) => ({
          id: Number(item?.id || idx + 1),
          rank: idx + 1,
          title: String(item?.title_short || item?.title || 'Sem título').trim(),
          artist: String(item?.artist?.name || 'Artista desconhecido').trim(),
          albumTitle: String(item?.album?.title || '').trim(),
          genre: 'Hits',
          coverUrl:
            item?.album?.cover_big ||
            item?.album?.cover_medium ||
            item?.album?.cover ||
            FALLBACK_RADIO_LOGO,
          previewUrl: item?.preview || undefined,
          deezerLink: item?.link || undefined,
        }));
        resolve(mapped);
      } else {
        resolve([]);
      }
    };

    const url = `https://api.deezer.com/chart/0/tracks?limit=20&output=jsonp&callback=${callbackName}`;

    script.src = url;
    script.async = true;
    script.onerror = () => {
      window.clearTimeout(timeoutId);
      cleanup();
      resolve([]);
    };

    document.body.appendChild(script);
  });

const shuffleArray = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const fetchDiverseTop20FromDeezer = async (
  seed: number,
  excludeIds: Set<number>
): Promise<DeezerChartTrack[]> => {
  const randomOffset = Math.floor(Math.random() * 100);
  const effectiveSeed = seed * 37 + randomOffset;

  const selectedStyles = shuffleArray(TOP20_STYLE_QUERIES).slice(0, 20);

  const [chartSample, ...styleResults] = await Promise.all([
    fetchDeezerChartSampleJsonp(),
    ...selectedStyles.map((st, idx) => {
      const offset = ((effectiveSeed + idx * 7) % 12) * 5;
      return queryDeezerJsonp(st.query, 6, offset);
    }),
  ]);

  const collected: DeezerChartTrack[] = [];
  const seenIds = new Set<number>();
  const seenKeys = new Set<string>();

  const tryAdd = (item: any, genreLabel: string, allowExcluded: boolean) => {
    if (collected.length >= 20) return;
    const id = Number(item?.id || 0);
    const title = String(item?.title_short || item?.title || '').trim();
    const artist = String(item?.artist?.name || '').trim();
    if (!id || !title || !artist) return;

    const dedupeKey = `${title.toLowerCase()}::${artist.toLowerCase()}`;
    if (seenIds.has(id) || seenKeys.has(dedupeKey)) return;
    if (!allowExcluded && excludeIds.has(id)) return;

    seenIds.add(id);
    seenKeys.add(dedupeKey);

    collected.push({
      id,
      rank: collected.length + 1,
      title,
      artist,
      albumTitle: String(item?.album?.title || '').trim(),
      genre: genreLabel,
      coverUrl:
        item?.album?.cover_big ||
        item?.album?.cover_medium ||
        item?.album?.cover ||
        FALLBACK_RADIO_LOGO,
      previewUrl: item?.preview || undefined,
      deezerLink: item?.link || undefined,
    });
  };

  for (let sIdx = 0; sIdx < styleResults.length; sIdx++) {
    const list = shuffleArray(styleResults[sIdx] || []);
    for (const item of list) {
      const before = collected.length;
      tryAdd(item, selectedStyles[sIdx].label, false);
      if (collected.length > before) break;
    }
    if (collected.length >= 20) break;
  }

  if (collected.length < 20 && Array.isArray(chartSample)) {
    for (const track of shuffleArray(chartSample)) {
      tryAdd(
        {
          id: track.id,
          title: track.title,
          artist: { name: track.artist },
          album: { title: track.albumTitle, cover_big: track.coverUrl },
          preview: track.previewUrl,
          link: track.deezerLink,
        },
        'Hits',
        false
      );
      if (collected.length >= 20) break;
    }
  }

  if (collected.length < 20) {
    for (let sIdx = 0; sIdx < styleResults.length; sIdx++) {
      for (const item of shuffleArray(styleResults[sIdx] || [])) {
        tryAdd(item, selectedStyles[sIdx].label, true);
        if (collected.length >= 20) break;
      }
      if (collected.length >= 20) break;
    }
  }

  return shuffleArray(collected)
    .slice(0, 20)
    .map((track, idx) => ({
      ...track,
      rank: idx + 1,
    }));
};

const buildStationDeezerQuery = (station: ExtendedRadioStation): string => {
  const directTrack =
    station.nowPlaying?.trim() || station.currentTrack?.trim() || station.song?.trim();
  if (directTrack && directTrack.length > 2) {
    return directTrack.slice(0, 80);
  }

  const tags = (station.tags || '')
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter((t) => t && t !== 'radio' && t !== 'fm' && t !== 'am' && t !== 'brazil');

  if (tags.length > 0) {
    return tags[0];
  }

  const cleanName = (station.name || '')
    .replace(/\b(fm|am|radio|rádio|web|ao vivo|hd|brasil|br)\b/gi, '')
    .replace(/\d+(\.\d+)?/g, '')
    .trim();

  if (cleanName.length >= 2) {
    return cleanName.slice(0, 50);
  }

  return DEEZER_FALLBACK_QUERIES[
    Math.floor(Math.random() * DEEZER_FALLBACK_QUERIES.length)
  ];
};

const fetchDeezerTrackForStation = async (
  station: ExtendedRadioStation,
  forceRefresh = false
): Promise<DeezerNowPlaying | null> => {
  const cacheKey = station.stationuuid || station.name.trim().toLowerCase();
  const cached = deezerMemoryCache.get(cacheKey);

  if (!forceRefresh && cached && Date.now() - cached.fetchedAt < DEEZER_CACHE_TTL_MS) {
    return cached;
  }

  const primaryQuery = buildStationDeezerQuery(station);
  let tracks = await queryDeezerJsonp(primaryQuery, 12);

  if (!tracks || tracks.length === 0) {
    const fallbackQuery =
      DEEZER_FALLBACK_QUERIES[Math.floor(Math.random() * DEEZER_FALLBACK_QUERIES.length)];
    tracks = await queryDeezerJsonp(fallbackQuery, 12);
  }

  if (!tracks || tracks.length === 0) {
    return cached || null;
  }

  const chosen = tracks[Math.floor(Math.random() * tracks.length)];
  const coverUrl =
    chosen?.album?.cover_xl ||
    chosen?.album?.cover_big ||
    chosen?.album?.cover_medium ||
    chosen?.album?.cover ||
    FALLBACK_RADIO_LOGO;

  const result: DeezerNowPlaying = {
    trackId: Number(chosen?.id || 0),
    title: String(chosen?.title_short || chosen?.title || 'Música ao vivo').trim(),
    artist: String(chosen?.artist?.name || 'Artista').trim(),
    albumTitle: String(chosen?.album?.title || '').trim(),
    coverUrl,
    previewUrl: chosen?.preview || undefined,
    queryUsed: primaryQuery,
    fetchedAt: Date.now(),
  };

  deezerMemoryCache.set(cacheKey, result);
  return result;
};

const STORIES_DATA = [
  { name: 'Jovem Pan', logo: 'https://img.radios.com.br/radio/lg/radio13388_1757040203.jpg', url: 'https://jovempan.com.br' },
  { name: 'CBN', logo: 'https://s3.glbimg.com/v1/AUTH_3ec28e89a5754c7b937cbc7ade6b1ace/assets/common/cbn-1024x1024.svg', url: 'https://cbn.globoradio.globo.com' },
  { name: 'BandNews', logo: 'https://img.band.com.br/image/2025/03/28/lofo-ao-vivo-bandnews-91316_300x300.png', url: 'https://bandnewsfm.band.uol.com.br' },
  { name: 'Antena 1', logo: 'https://img.radios.com.br/radio/xl/radio9505_1574106966.jpg', url: 'https://antena1.com.br' },
  { name: 'Transamérica', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/32/Rede_Transam%C3%A9rica_logo.png', url: 'https://transamerica.com.br' },
  { name: 'Massa FM', logo: 'https://radioamantes.com/wp-content/uploads/2019/09/massa-fm.jpg', url: 'https://massafm.com.br' },
  { name: 'Rádio Globo', logo: 'https://img.radios.com.br/radio/md/radio8817_1676300226.png', url: 'https://radioglobo.globo.com' },
  { name: 'Kiss FM', logo: 'https://kissfm.com.br/wp-content/uploads/2024/08/Madrugada_Kiss.png', url: 'https://kissfm.com.br' },
  { name: 'Kiis FM', logo: 'https://img.radios.com.br/radio/xl/radio72023_1702994214.jpeg', url: 'https://kiisfm.iheart.com/' },
  { name: 'Band FM', logo: 'https://upload.wikimedia.org/wikipedia/pt/1/1f/Logotipo_da_BandNews_FM.png', url: 'https://bandfm.band.uol.com.br' },
  { name: 'Clube FM', logo: 'https://yt3.googleusercontent.com/gAgCvOpnliRNhl7zfEVESJTnHt6ucQjxJDG7R-OAE78R6wz1IGbTEiln6gp4HpBdVU1S8EIAduc=s900-c-k-c0x00ffffff-no-rj', url: 'https://clubefm.com.br' },
  { name: 'Feliz FM', logo: 'https://tudoradio.com/img/uploads/radios/63ad97b8191c6.png', url: 'https://felizfm.fm' },
  { name: 'Nativa FM', logo: 'https://play-lh.googleusercontent.com/wjb4ogU4G9GC-ckpP0FwH-g8djFPPM1yCHedYBBIPruY3MmpAsR2xVa-kTZXLb4BmQ', url: 'https://nativa.fm' },
  { name: 'BH FM', logo: 'https://play-lh.googleusercontent.com/NtWriUQSnawi2s9DD9wvujyeFgYbVsn9buq_8VomcBSgIDR0iP2XPT-SuM7JynSW-c0', url: 'https://bhfm.com.br' },
  { name: 'Top FM', logo: 'https://upload.wikimedia.org/wikipedia/pt/thumb/1/10/Logotipo_da_Top_FM.png/250px-Logotipo_da_Top_FM.png', url: 'https://topfm.com.br' },
  { name: 'Ótima FM', logo: 'https://img.radios.com.br/radio/lg/radio27258_1646778302.png', url: 'https://otimafm.com.br' },
  { name: 'Liberdade FM', logo: 'https://img.radios.com.br/radio/md/radio13590_1661519400.jpeg', url: 'https://www.radioliberdade.com.br/' },
  { name: 'Rádio Metropolitana', logo: 'https://img.radios.com.br/radio/lg/radio13900_1665067845.png', url: 'http://www.metropolitanafm.com.br/' },
  { name: 'Rádio Bom Sucesso', logo: 'https://img.radios.com.br/radio/md/radio10473_1574106832.jpg', url: 'https://radiobomsucesso.com.br/' },
  { name: 'Rádio Itatiaia', logo: 'https://img.radios.com.br/radio/lg/radio14_1646746883.jpeg', url: 'https://www.itatiaia.com.br/' },
  { name: 'Rádio Canção Nova', logo: 'https://img.radios.com.br/radio/lg/radio11125_1568051795.png', url: 'https://radio.cancaonova.com/' },
  { name: 'Rádio Inconfidência', logo: 'https://img.radios.com.br/radio/lg/radio139_1488725850.jpg', url: 'https://www.inconfidencia.com.br/' },
  { name: 'Rádio Jornal', logo: 'https://img.radios.com.br/radio/lg/radio13488_1558098324.jpg', url: 'https://radiojornal.com.br/' },
  { name: 'Rádio Gaúcha', logo: 'https://img.radios.com.br/radio/md/radio13176_1628168105.png', url: 'https://gauchazh.clicrbs.com.br/' },
  { name: 'Rádio Band FM ', logo: 'https://img.radios.com.br/radio/lg/radio10358_1526480428.jpg', url: 'https://www.band.com.br/band-fm/' },
  { name: 'Rádio Antena 1', logo: 'https://img.radios.com.br/radio/lg/radio15456_1758287813.jpg', url: 'https://www.antena1rio.com.br/' },
  { name: 'Rádio Clube', logo: 'https://img.radios.com.br/radio/lg/radio11839_1658250334.png', url: 'https://clube.fm/' },
  { name: 'Rádio FM O Dia', logo: 'https://img.radios.com.br/radio/lg/radio229211_1706128532.jpeg', url: 'https://macae.fmodia.com.br/' },
  { name: 'Super Rádio Tupi', logo: 'https://img.radios.com.br/radio/lg/radio14215_1732190432.png', url: 'https://www.tupi.fm/' },
  { name: 'Rádio Nativa', logo: 'https://img.radios.com.br/radio/lg/radio14040_1677589865.png', url: 'https://www.band.com.br/radios/nativa/sao-paulo' },
  { name: 'Rádio Kboing', logo: 'https://img.radios.com.br/radio/lg/radio29604_1653915617.jpg', url: 'https://www.kboingfm.com.br' },
  { name: 'Rádio Melodia', logo: 'https://img.radios.com.br/radio/lg/radio13848_1439401456.jpg', url: 'http://www.melodia.com.br/' },
  { name: 'Web Vintage Radio', logo: 'https://img.radios.com.br/radio/lg/radio61905_1558962314.jpg', url: 'https://www.sistemavintage.com/' },
];

const SUGGESTED_TAGS = [
  'Jovem Pan',
  'Antena 1',
  'Coca-Cola FM',
  'BandNews',
  'Alpha FM',
  'Nativa',
  'Mix FM',
  '89 Rock',
  'Nova Brasil',
  'Energia 97',
  'Transamérica',
  'CBN',
  'Metropolitana',
  'Disney',
  'Rádio Globo',
];

const GENRES_DATA = [
  { id: 'sertanejo', name: 'Sertanejo', tag: 'sertanejo', count: '1.420+ rádios', accent: 'from-green-600 to-emerald-700' },
  { id: 'pop', name: 'Pop & Hits', tag: 'pop', count: '980+ rádios', accent: 'from-yellow-500 to-amber-600' },
  { id: 'gospel', name: 'Gospel / Católica', tag: 'gospel', count: '1.150+ rádios', accent: 'from-blue-600 to-indigo-700' },
  { id: 'noticias', name: 'Notícias & Esportes', tag: 'news', count: '640+ rádios', accent: 'from-emerald-700 to-teal-800' },
  { id: 'rock', name: 'Rock & Clássicos', tag: 'rock', count: '530+ rádios', accent: 'from-gray-800 to-gray-950' },
  { id: 'mpb', name: 'MPB & Samba', tag: 'mpb', count: '490+ rádios', accent: 'from-green-500 to-yellow-500' },
  { id: 'forro', name: 'Forró & Piseiro', tag: 'forro', count: '710+ rádios', accent: 'from-amber-500 to-orange-600' },
  { id: 'flashback', name: 'Flashback / Anos 80', tag: '80s', count: '430+ rádios', accent: 'from-red-500 to-rose-700' },
  { id: 'eletronica', name: 'Eletrônica & Dance', tag: 'dance', count: '390+ rádios', accent: 'from-teal-500 to-cyan-700' },
  { id: 'pagode', name: 'Pagode & Axé', tag: 'pagode', count: '360+ rádios', accent: 'from-yellow-600 to-green-600' },
  { id: 'adulto', name: 'Adulto Contemporâneo', tag: 'adult contemporary', count: '310+ rádios', accent: 'from-slate-700 to-slate-900' },
  { id: 'ecletica', name: 'Eclética / Variedades', tag: 'hits', count: '1.890+ rádios', accent: 'from-green-600 to-green-800' },
];

const BRAZIL_STATES = [
  { uf: 'AC', name: 'Acre', query: 'Acre' },
  { uf: 'AL', name: 'Alagoas', query: 'Alagoas' },
  { uf: 'AP', name: 'Amapá', query: 'Amapa' },
  { uf: 'AM', name: 'Amazonas', query: 'Amazonas' },
  { uf: 'BA', name: 'Bahia', query: 'Bahia' },
  { uf: 'CE', name: 'Ceará', query: 'Ceara' },
  { uf: 'DF', name: 'Distrito Federal', query: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo', query: 'Espirito Santo' },
  { uf: 'GO', name: 'Goiás', query: 'Goias' },
  { uf: 'MA', name: 'Maranhão', query: 'Maranhao' },
  { uf: 'MT', name: 'Mato Grosso', query: 'Mato Grosso' },
  { uf: 'MS', name: 'Mato Grosso do Sul', query: 'Mato Grosso do Sul' },
  { uf: 'MG', name: 'Minas Gerais', query: 'Minas Gerais' },
  { uf: 'PA', name: 'Pará', query: 'Para' },
  { uf: 'PB', name: 'Paraíba', query: 'Paraiba' },
  { uf: 'PR', name: 'Paraná', query: 'Parana' },
  { uf: 'PE', name: 'Pernambuco', query: 'Pernambuco' },
  { uf: 'PI', name: 'Piauí', query: 'Piaui' },
  { uf: 'RJ', name: 'Rio de Janeiro', query: 'Rio de Janeiro' },
  { uf: 'RN', name: 'Rio Grande do Norte', query: 'Rio Grande do Norte' },
  { uf: 'RS', name: 'Rio Grande do Sul', query: 'Rio Grande do Sul' },
  { uf: 'RO', name: 'Rondônia', query: 'Rondonia' },
  { uf: 'RR', name: 'Roraima', query: 'Roraima' },
  { uf: 'SC', name: 'Santa Catarina', query: 'Santa Catarina' },
  { uf: 'SP', name: 'São Paulo', query: 'Sao Paulo' },
  { uf: 'SE', name: 'Sergipe', query: 'Sergipe' },
  { uf: 'TO', name: 'Tocantins', query: 'Tocantins' },
];

type SocialPlatform = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'instagram';

interface SharePopupPayload {
  platform: SocialPlatform;
  stationName: string;
  stationLogoUrl: string;
  radioLogoUrl: string;
  artistTrackText?: string;
  locationLabel: string;
  listenersCountFormatted: string;
  shareUrl: string;
  shareText: string;
  fullMessage: string;
  filename: string;
  cardBlob: Blob | null;
  cardPreviewUrl: string | null;
  copied: boolean;
}

interface StationReactionData {
  likes: number;
  dislikes: number;
  userReaction: 'like' | 'dislike' | null;
}

const SOCIAL_PLATFORM_META: Record<
  SocialPlatform,
  { label: string; buttonClass: string; badgeText: string; hint: string }
> = {
  whatsapp: {
    label: 'WhatsApp',
    buttonClass: 'bg-[#25D366] hover:bg-[#1fb857] text-white',
    badgeText: 'Compartilhamento real no WhatsApp',
    hint: 'O texto com o link www.radiojobs.com.br foi copiado e a imagem do card foi gerada. Ao abrir o WhatsApp, anexe o card se desejar.',
  },
  facebook: {
    label: 'Facebook',
    buttonClass: 'bg-[#1877F2] hover:bg-[#1464cc] text-white',
    badgeText: 'Compartilhamento real no Facebook',
    hint: 'O Facebook lê as tags Open Graph (foto da rádio/artista + www.radiojobs.com.br). Você também pode anexar o card baixado.',
  },
  x: {
    label: 'X (Twitter)',
    buttonClass: 'bg-black hover:bg-gray-800 text-white',
    badgeText: 'Compartilhamento real no X',
    hint: 'O post abre preenchido com o link www.radiojobs.com.br e o pedido de apoio de R$ 10,00. Anexe o card PNG para destacar a foto.',
  },
  linkedin: {
    label: 'LinkedIn',
    buttonClass: 'bg-[#0A66C2] hover:bg-[#0854a0] text-white',
    badgeText: 'Compartilhamento real no LinkedIn',
    hint: 'O LinkedIn abre com www.radiojobs.com.br. Cole o texto copiado e anexe o card PNG com a rádio e o QR Code.',
  },
  instagram: {
    label: 'Instagram',
    buttonClass: 'bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 hover:opacity-95 text-white',
    badgeText: 'Compartilhamento real no Instagram',
    hint: 'No celular, o compartilhamento nativo tenta enviar o card direto; no navegador, use o card baixado e cole o texto no Story ou Feed.',
  },
};

const generateRandomLiveListeners = (): number => {
  return (
    Math.floor(Math.random() * (MAX_LIVE_LISTENERS - MIN_LIVE_LISTENERS + 1)) +
    MIN_LIVE_LISTENERS
  );
};

const fluctuateListenersCount = (current: number): number => {
  const direction = Math.random() < 0.5 ? -1 : 1;
  const magnitude = Math.floor(Math.random() * 186) + 25;
  let next = current + direction * magnitude;

  if (next < MIN_LIVE_LISTENERS) {
    next = MIN_LIVE_LISTENERS + Math.floor(Math.random() * 140) + 20;
  } else if (next > MAX_LIVE_LISTENERS) {
    next = MAX_LIVE_LISTENERS - Math.floor(Math.random() * 140) - 20;
  }

  return next;
};

const normalizeHomepageUrl = (url?: string): string | null => {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.includes('.') && !trimmed.includes(' ')) {
    return `https://${trimmed}`;
  }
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

  if (city && state && city.toLowerCase() !== state.toLowerCase()) {
    return `${city} - ${state}`;
  }
  if (city) return city;
  if (state) return state;
  if (country) return country;
  return 'Brasil';
};

const queryRadioBrowserWithFallback = async <T,>(pathWithQuery: string): Promise<T | null> => {
  const mirrors = [...RADIO_BROWSER_MIRRORS];
  for (const baseUrl of mirrors) {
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

const fetchStationDetailsByUuids = async (
  uuids: string[]
): Promise<Record<string, ExtendedRadioStation>> => {
  const cleanUuids = Array.from(new Set(uuids.filter(Boolean)));
  if (cleanUuids.length === 0) return {};

  const data = await queryRadioBrowserWithFallback<ExtendedRadioStation[]>(
    `/stations/byuuid?uuids=${encodeURIComponent(cleanUuids.join(','))}`
  );

  const map: Record<string, ExtendedRadioStation> = {};
  if (Array.isArray(data)) {
    for (const item of data) {
      if (item && item.stationuuid) {
        map[item.stationuuid] = item;
      }
    }
  }
  return map;
};

const enrichStationsWithRadioBrowser = async (
  stations: ExtendedRadioStation[]
): Promise<ExtendedRadioStation[]> => {
  if (!stations || stations.length === 0) return [];

  const missingUuids = stations
    .filter((st) => st.stationuuid && (!st.homepage || !st.city || !st.state))
    .map((st) => st.stationuuid);

  if (missingUuids.length === 0) return stations;

  const detailsMap = await fetchStationDetailsByUuids(missingUuids);

  return stations.map((st) => {
    const remote = detailsMap[st.stationuuid];
    if (!remote) return st;
    return {
      ...st,
      homepage: st.homepage?.trim() || remote.homepage?.trim() || '',
      city: st.city?.trim() || remote.city?.trim() || '',
      state: st.state?.trim() || remote.state?.trim() || '',
      country: st.country?.trim() || remote.country?.trim() || 'Brazil',
    };
  });
};

const generateInitialStationReactions = (stationuuid: string): StationReactionData => {
  let hash = 0;
  for (let i = 0; i < stationuuid.length; i++) {
    hash = (hash * 31 + stationuuid.charCodeAt(i)) >>> 0;
  }
  const likes = 140 + (hash % 4850);
  const dislikes = 2 + ((hash >> 4) % 48);
  return {
    likes,
    dislikes,
    userReaction: null,
  };
};

const formatReactionCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return String(count);
};

const formatMinutesSeconds = (totalSeconds: number): string => {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

const updateSocialMetaTags = (
  station?: ExtendedRadioStation | null,
  deezerTrack?: DeezerNowPlaying | null
) => {
  const stationName = station?.name?.trim() || 'Rádio Jobs';
  const stationLogo =
    deezerTrack?.coverUrl ||
    (station?.favicon && station.favicon.startsWith('http')
      ? station.favicon
      : RADIOJOBS_BRAND_LOGO);

  const sharePageUrl = station
    ? `${SITE_SHARE_URL}/?radio=${encodeURIComponent(stationName)}&logo=${encodeURIComponent(
        stationLogo
      )}&brandLogo=${encodeURIComponent(RADIOJOBS_BRAND_LOGO)}`
    : SITE_SHARE_URL;

  const trackLabel = deezerTrack ? ` • ${deezerTrack.artist} - ${deezerTrack.title}` : '';
  const title = station
    ? `Estou ouvindo ${stationName}${trackLabel} ao vivo na Rádio Jobs!`
    : 'Rádio Jobs - Ouça rádios brasileiras ao vivo';

  const description = station
    ? `Sintonize agora ${stationName} (${formatStationLocation(station)}) ao vivo gratuitamente! Ajude a manter a Rádio Jobs no ar com uma doação de R$ 10,00 em www.radiojobs.com.br`
    : 'Ouça as melhores rádios do Brasil e do mundo ao vivo! Ajude a Rádio Jobs com R$ 10,00 em www.radiojobs.com.br';

  const setMeta = (attr: 'property' | 'name', key: string, content: string) => {
    let tag = document.querySelector(`meta[${attr}="${key}"]`);
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute(attr, key);
      document.head.appendChild(tag);
    }
    tag.setAttribute('content', content);
  };

  setMeta('property', 'og:site_name', 'Rádio Jobs');
  setMeta('property', 'og:type', 'website');
  setMeta('property', 'og:url', sharePageUrl);
  setMeta('property', 'og:title', title);
  setMeta('property', 'og:description', description);
  setMeta('property', 'og:image', stationLogo);
  setMeta('property', 'og:image:secure_url', stationLogo);
  setMeta('property', 'og:logo', RADIOJOBS_BRAND_LOGO);

  setMeta('name', 'twitter:card', 'summary_large_image');
  setMeta('name', 'twitter:title', title);
  setMeta('name', 'twitter:description', description);
  setMeta('name', 'twitter:image', stationLogo);
};

const loadImageForCanvas = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const generateShareCardBlob = async (
  stationName: string,
  stationLogoUrl: string,
  radioLogoUrl: string,
  listenersText: string,
  trackSubtitle?: string
): Promise<Blob | null> => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const bgGradient = ctx.createLinearGradient(0, 0, 1080, 1080);
  bgGradient.addColorStop(0, '#064e3b');
  bgGradient.addColorStop(0.5, '#0f172a');
  bgGradient.addColorStop(1, '#020617');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, 1080, 1080);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(32, 32, 1016, 1016);

  const [brandImg, radioImg, coverImg, qrImg] = await Promise.all([
    loadImageForCanvas(RADIOJOBS_BRAND_LOGO),
    loadImageForCanvas(radioLogoUrl),
    loadImageForCanvas(stationLogoUrl),
    loadImageForCanvas(DONATION_QR_IMAGE_URL),
  ]);

  if (brandImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(430, 56, 220, 92, 18);
    ctx.clip();
    ctx.drawImage(brandImg, 430, 56, 220, 92);
    ctx.restore();
  }

  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.roundRect(330, 170, 420, 46, 23);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`● AO VIVO • ${listenersText} OUVINTES`, 540, 201);

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(100, 250, 400, 400, 36);
  ctx.fill();
  ctx.clip();
  const mainImg = coverImg || radioImg || brandImg;
  if (mainImg) {
    ctx.drawImage(mainImg, 100, 250, 400, 400);
  }
  ctx.restore();

  if (radioImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(155, 595, 44, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#facc15';
    ctx.stroke();
    ctx.clip();
    ctx.drawImage(radioImg, 111, 551, 88, 88);
    ctx.restore();
  }

  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(580, 250, 400, 400, 36);
  ctx.fill();
  if (qrImg) {
    ctx.drawImage(qrImg, 600, 270, 360, 360);
  } else {
    ctx.fillStyle = '#064e3b';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('QR Code PIX', 780, 450);
  }
  ctx.restore();

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ESCANEIE E DOE R$ 10,00', 780, 690);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  const truncatedName =
    stationName.length > 28 ? `${stationName.slice(0, 27)}...` : stationName;
  ctx.fillText(truncatedName, 540, 756);

  if (trackSubtitle) {
    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 26px sans-serif';
    const truncatedTrack =
      trackSubtitle.length > 44 ? `${trackSubtitle.slice(0, 43)}...` : trackSubtitle;
    ctx.fillText(`♪ ${truncatedTrack}`, 540, 804);
  }

  ctx.fillStyle = 'rgba(22, 163, 74, 0.25)';
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(90, 836, 900, 112, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 29px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AJUDE A MANTER A RÁDIO JOBS NO AR!', 540, 882);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px sans-serif';
  ctx.fillText('Doação de R$ 10,00 para ajuda e manutenção', 540, 922);

  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('www.radiojobs.com.br', 540, 1002);

  return new Promise((resolve) => {
    try {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
    } catch (err) {
      console.warn('Erro ao gerar blob do card (CORS):', err);
      resolve(null);
    }
  });
};

const triggerBlobDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = filename;
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
};

const buildPlatformShareIntentUrl = (
  platform: SocialPlatform,
  shareUrl: string,
  shareText: string,
  fullMessage: string
): string | null => {
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedFullMessage = encodeURIComponent(fullMessage);
  const encodedShortText = encodeURIComponent(shareText);

  if (platform === 'whatsapp') {
    return `https://api.whatsapp.com/send?text=${encodedFullMessage}`;
  }
  if (platform === 'facebook') {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShortText}`;
  }
  if (platform === 'x') {
    return `https://twitter.com/intent/tweet?text=${encodedShortText}&url=${encodedUrl}`;
  }
  if (platform === 'linkedin') {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
  }
  return 'https://www.instagram.com/';
};

const pickDifferentStations = (
  pool: ExtendedRadioStation[],
  previousList: ExtendedRadioStation[],
  count: number,
  extraExcludeIds?: Set<string>
): ExtendedRadioStation[] => {
  if (!pool || pool.length === 0) return [];
  if (pool.length <= count) {
    return [...pool].sort(() => Math.random() - 0.5);
  }

  const prevIds = new Set(previousList.map((st) => st.stationuuid));
  const strictlyDifferent = pool.filter(
    (st) => !prevIds.has(st.stationuuid) && !(extraExcludeIds && extraExcludeIds.has(st.stationuuid))
  );

  if (strictlyDifferent.length >= count) {
    return [...strictlyDifferent].sort(() => Math.random() - 0.5).slice(0, count);
  }

  const notInPrevious = pool.filter((st) => !prevIds.has(st.stationuuid));
  if (notInPrevious.length >= count) {
    return [...notInPrevious].sort(() => Math.random() - 0.5).slice(0, count);
  }

  const selected = [...notInPrevious].sort(() => Math.random() - 0.5);
  const selectedIds = new Set(selected.map((st) => st.stationuuid));
  const remainder = pool
    .filter((st) => !selectedIds.has(st.stationuuid))
    .sort(() => Math.random() - 0.5)
    .slice(0, count - selected.length);

  return [...selected, ...remainder];
};

const SocialIcons = {
  whatsapp: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.86 9.86 0 0 1-1.51-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.46-4.44 9.89-9.88 9.89Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35Z" />
    </svg>
  ),
  facebook: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M22.675 0h-21.35C.597 0 0 .597 0 1.326v21.348C0 23.403.597 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12V24h6.116c.73 0 1.323-.597 1.323-1.326V1.326C24 .597 23.405 0 22.675 0Z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  ),
};

const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const radioContext = useRadio() as any;
  const {
    recentlyPlayed = [],
    playStation,
    currentStation,
    isPlaying: contextIsPlaying,
    togglePlay,
  } = radioContext || {};

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const adAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const videoClipRef = useRef<HTMLVideoElement | null>(null);
  const videoContainerRef = useRef<HTMLDivElement | null>(null);
  const clipSearchBoxRef = useRef<HTMLDivElement | null>(null);

  const adTimerRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const recentTop20IdsRef = useRef<Set<number>>(new Set());
  const top20SeedRef = useRef<number>(Math.floor(Math.random() * 10000));
  const clipSearchSeqRef = useRef<number>(0);

  // Referência para evitar que o refresh automático interrompa um clipe buscado
  const clipPlaybackModeRef = useRef<'random' | 'search'>('random');
  const clipSmartSearchSeqRef = useRef<number>(0);

  const [localActiveStation, setLocalActiveStation] = useState<ExtendedRadioStation | null>(null);
  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsBuffering, setLocalIsBuffering] = useState(false);
  const [localVolume, setLocalVolume] = useState(0.85);
  const [localMuted, setLocalMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [showDonationModal, setShowDonationModal] = useState(false);
  const [sharePopup, setSharePopup] = useState<SharePopupPayload | null>(null);
  const [preparingShare, setPreparingShare] = useState(false);

  const [deezerTracksMap, setDeezerTracksMap] = useState<Record<string, DeezerNowPlaying>>({});
  const [loadingDeezerTrack, setLoadingDeezerTrack] = useState(false);

  const [deezerTop20, setDeezerTop20] = useState<DeezerChartTrack[]>([]);
  const [loadingTop20, setLoadingTop20] = useState(true);
  const [isRefreshingTop20, setIsRefreshingTop20] = useState(false);
  const [top20UpdatedAt, setTop20UpdatedAt] = useState<string>('');
  const [top20Countdown, setTop20Countdown] = useState<number>(60);
  const [playingPreviewId, setPlayingPreviewId] = useState<number | null>(null);

  // Player de Clipes + Playlist estilo YouTube
  const [clipPlaylist, setClipPlaylist] = useState<MusicClipItem[]>([]);
  const [loadingClipPlaylist, setLoadingClipPlaylist] = useState(true);
  const [currentClip, setCurrentClip] = useState<MusicClipItem | null>(null);
  const [currentTop20TrackId, setCurrentTop20TrackId] = useState<number | null>(null);
  const [clipPlaybackMode, setClipPlaybackMode] = useState<'random' | 'search'>('random');
  const [loadingClip, setLoadingClip] = useState(true);
  const [isClipPlaying, setIsClipPlaying] = useState(false);
  const [clipAutoplayBlocked, setClipAutoplayBlocked] = useState(false);
  const [clipStatusMessage, setClipStatusMessage] = useState<string>('');

  // Troca aleatória automática de clipe após 60 segundos
  const [clipAutoRotateCountdown, setClipAutoRotateCountdown] = useState<number>(
    CLIP_AUTO_SWITCH_SECONDS
  );

  // Exibição do QR Code no Player após 30 minutos (1800 segundos)
  const [showPlayerQrCode, setShowPlayerQrCode] = useState<boolean>(false);
  const [qrCodeSecondsLeft, setQrCodeSecondsLeft] = useState<number>(QR_CODE_DELAY_SECONDS);

  // Estados da Barra de Busca Inteligente de Videoclipes
  const [clipSearchQuery, setClipSearchQuery] = useState('');
  const [clipSearchResults, setClipSearchResults] = useState<MusicClipItem[]>([]);
  const [isSearchingClips, setIsSearchingClips] = useState(false);
  const [showClipSearchDropdown, setShowClipSearchDropdown] = useState(false);
  const [clipSearchError, setClipSearchError] = useState('');

  const [isPlayingRecommendation, setIsPlayingRecommendation] = useState(false);
  const [recommendedTrack, setRecommendedTrack] = useState<DeezerChartTrack | null>(null);
  const [recElapsed, setRecElapsed] = useState(0);
  const [recRemaining, setRecRemaining] = useState(RECOMMENDATION_DURATION_SECONDS);

  const [isPlayingAd, setIsPlayingAd] = useState(false);
  const [currentAd, setCurrentAd] = useState<PreRollAd | null>(null);
  const [pendingStation, setPendingStation] = useState<ExtendedRadioStation | null>(null);
  const [adElapsed, setAdElapsed] = useState(0);
  const [adRemaining, setAdRemaining] = useState(30);

  const [stationListenersMap, setStationListenersMap] = useState<Record<string, number>>({});
  const [defaultGlobalListeners, setDefaultGlobalListeners] = useState<number>(() =>
    generateRandomLiveListeners()
  );

  // Temporizador para exibir o QR Code https://radiojobs.com.br/qr2.png após 30 minutos
  useEffect(() => {
    const qrInterval = window.setInterval(() => {
      setQrCodeSecondsLeft((prev) => {
        if (prev <= 1) {
          setShowPlayerQrCode(true);
          window.clearInterval(qrInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(qrInterval);
  }, []);

  // Carrega a playlist de clipes em vídeo (30s) da API do iTunes
  const loadClipPlaylistFromItunes = useCallback(async () => {
    setLoadingClipPlaylist(true);
    try {
      const selectedStyles = shuffleArray(TOP20_STYLE_QUERIES).slice(0, 6);
      const responses = await Promise.all(
        selectedStyles.map((st) => fetchItunesMusicVideos(st.query, 4))
      );

      const seen = new Set<string>();
      const merged: MusicClipItem[] = [];
      for (const list of responses) {
        for (const item of list) {
          if (!seen.has(item.id) && item.videoUrl) {
            seen.add(item.id);
            merged.push(item);
          }
        }
      }

      if (merged.length > 0) {
        setClipPlaylist(shuffleArray(merged).slice(0, 16));
      }
    } catch (err) {
      console.warn('Erro ao montar playlist de clipes iTunes:', err);
    } finally {
      setLoadingClipPlaylist(false);
    }
  }, []);

  useEffect(() => {
    loadClipPlaylistFromItunes();
  }, [loadClipPlaylistFromItunes]);

  // Fecha o dropdown da busca inteligente ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        clipSearchBoxRef.current &&
        !clipSearchBoxRef.current.contains(event.target as Node)
      ) {
        setShowClipSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Busca inteligente com debounce (não interfere no vídeo que está tocando)
  useEffect(() => {
    const term = clipSearchQuery.trim();
    if (term.length < 2) {
      setClipSearchResults([]);
      setClipSearchError('');
      setIsSearchingClips(false);
      return;
    }

    const seq = ++clipSmartSearchSeqRef.current;
    setIsSearchingClips(true);
    setClipSearchError('');

    const debounceId = window.setTimeout(async () => {
      try {
        const results = await fetchItunesMusicVideos(term, 12);
        if (seq !== clipSmartSearchSeqRef.current) return;
        setClipSearchResults(results);
        if (results.length === 0) {
          setClipSearchError(`Nenhum videoclipe encontrado para "${term}".`);
        }
      } catch {
        if (seq !== clipSmartSearchSeqRef.current) return;
        setClipSearchError('Erro ao buscar videoclipes. Tente novamente.');
      } finally {
        if (seq === clipSmartSearchSeqRef.current) {
          setIsSearchingClips(false);
        }
      }
    }, 450);

    return () => window.clearTimeout(debounceId);
  }, [clipSearchQuery]);

  // Função auxiliar para tocar diretamente um objeto MusicClipItem no <video>
  const startClipObjectInPlayer = useCallback(
    (clipToPlay: MusicClipItem, mode: 'random' | 'search', shouldScroll = false) => {
      ++clipSearchSeqRef.current;
      clipPlaybackModeRef.current = mode;
      setClipPlaybackMode(mode);
      setClipStatusMessage('');
      setClipAutoplayBlocked(false);
      setClipAutoRotateCountdown(CLIP_AUTO_SWITCH_SECONDS);

      if (previewAudioRef.current && !previewAudioRef.current.paused) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }

      setLoadingClip(false);
      setCurrentClip(clipToPlay);

      window.setTimeout(() => {
        if (!videoClipRef.current) return;
        const vid = videoClipRef.current;
        vid.src = clipToPlay.videoUrl;
        vid.load();
        vid.muted = localMuted;
        vid.volume = localMuted ? 0 : localVolume;
        vid
          .play()
          .then(() => {
            setIsClipPlaying(true);
            setClipAutoplayBlocked(false);
          })
          .catch(() => {
            vid.muted = true;
            vid
              .play()
              .then(() => {
                setIsClipPlaying(true);
                setClipAutoplayBlocked(true);
              })
              .catch(() => {
                setIsClipPlaying(false);
                setClipAutoplayBlocked(true);
              });
          });
      }, 80);

      if (shouldScroll) {
        videoContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [localMuted, localVolume]
  );

  // Reproduz um videoclipe vindo da busca inteligente sem interferir nos clipes aleatórios
  const playSearchedClipInPlayer = useCallback(
    (clip: MusicClipItem, shouldScroll = false) => {
      setCurrentTop20TrackId(null);
      setShowClipSearchDropdown(false);
      startClipObjectInPlayer(
        { ...clip, sourceLabel: 'Busca Inteligente • 30s' },
        'search',
        shouldScroll
      );
    },
    [startClipObjectInPlayer]
  );

  // Submissão manual da busca (Enter ou botão Buscar)
  const handleClipSearchSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      const term = clipSearchQuery.trim();
      if (term.length < 2) return;

      setShowClipSearchDropdown(true);
      if (clipSearchResults.length > 0) {
        playSearchedClipInPlayer(clipSearchResults[0], false);
        return;
      }

      const seq = ++clipSmartSearchSeqRef.current;
      setIsSearchingClips(true);
      setClipSearchError('');
      try {
        const results = await fetchItunesMusicVideos(term, 12);
        if (seq !== clipSmartSearchSeqRef.current) return;
        setClipSearchResults(results);
        if (results.length > 0) {
          playSearchedClipInPlayer(results[0], false);
        } else {
          setClipSearchError(`Nenhum videoclipe encontrado para "${term}".`);
        }
      } finally {
        if (seq === clipSmartSearchSeqRef.current) {
          setIsSearchingClips(false);
        }
      }
    },
    [clipSearchQuery, clipSearchResults, playSearchedClipInPlayer]
  );

  // Busca exclusivamente um clipe em vídeo (30s iTunes) para uma música do Top 20
  const playTop20TrackInClipPlayer = useCallback(
    async (
      track: DeezerChartTrack,
      fallbackPool: DeezerChartTrack[] = [],
      shouldScroll = false
    ) => {
      clipPlaybackModeRef.current = 'random';
      setClipPlaybackMode('random');
      setClipAutoRotateCountdown(CLIP_AUTO_SWITCH_SECONDS);
      const searchSeq = ++clipSearchSeqRef.current;

      if (previewAudioRef.current && !previewAudioRef.current.paused) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }
      if (videoClipRef.current) {
        videoClipRef.current.pause();
      }

      setLoadingClip(true);
      setClipAutoplayBlocked(false);
      setClipStatusMessage('');

      try {
        const candidates = shuffleArray([
          track,
          ...fallbackPool.filter((t) => t.id !== track.id),
        ]);

        let matchedClip: MusicClipItem | null = null;
        let matchedTrackId: number | null = null;

        for (const candidate of candidates.slice(0, 6)) {
          if (searchSeq !== clipSearchSeqRef.current) return;
          const query = `${candidate.artist} ${candidate.title}`.trim();
          const found = await fetchItunesMusicVideos(query, 4);
          if (found.length > 0 && found[0].videoUrl) {
            matchedClip = {
              ...found[0],
              genre: candidate.genre || found[0].genre,
              coverUrl: candidate.coverUrl || found[0].coverUrl,
              mediaType: 'video',
              sourceLabel: 'Clipe iTunes • 30s',
            };
            matchedTrackId = candidate.id;
            break;
          }
        }

        if (!matchedClip && clipPlaylist.length > 0) {
          const randomFromPlaylist =
            clipPlaylist[Math.floor(Math.random() * clipPlaylist.length)];
          matchedClip = randomFromPlaylist;
          matchedTrackId = null;
        }

        if (!matchedClip) {
          const randomStyles = shuffleArray(TOP20_STYLE_QUERIES).slice(0, 4);
          for (const st of randomStyles) {
            if (searchSeq !== clipSearchSeqRef.current) return;
            const found = await fetchItunesMusicVideos(st.query, 5);
            if (found.length > 0 && found[0].videoUrl) {
              const chosenVideo = found[Math.floor(Math.random() * found.length)];
              matchedClip = {
                ...chosenVideo,
                genre: st.label,
                mediaType: 'video',
                sourceLabel: `Clipe Selecionado • ${st.label}`,
              };
              matchedTrackId = null;
              break;
            }
          }
        }

        if (searchSeq !== clipSearchSeqRef.current) return;

        if (!matchedClip) {
          setCurrentClip(null);
          setCurrentTop20TrackId(null);
          setIsClipPlaying(false);
          setClipStatusMessage('Nenhum clipe em vídeo encontrado agora. Clique em Sortear.');
          return;
        }

        // Adiciona o clipe encontrado ao topo da playlist se ainda não estiver nela
        setClipPlaylist((prev) => {
          if (prev.some((c) => c.id === matchedClip!.id)) return prev;
          return [matchedClip!, ...prev].slice(0, 20);
        });

        setCurrentTop20TrackId(matchedTrackId);
        setCurrentClip(matchedClip);

        window.setTimeout(() => {
          if (searchSeq !== clipSearchSeqRef.current || !videoClipRef.current) return;
          const vid = videoClipRef.current;
          vid.src = matchedClip!.videoUrl;
          vid.load();
          vid.muted = localMuted;
          vid.volume = localMuted ? 0 : localVolume;
          vid
            .play()
            .then(() => {
              setIsClipPlaying(true);
              setClipAutoplayBlocked(false);
            })
            .catch(() => {
              vid.muted = true;
              vid
                .play()
                .then(() => {
                  setIsClipPlaying(true);
                  setClipAutoplayBlocked(true);
                })
                .catch(() => {
                  setIsClipPlaying(false);
                  setClipAutoplayBlocked(true);
                });
            });
        }, 80);
      } finally {
        if (searchSeq === clipSearchSeqRef.current) {
          setLoadingClip(false);
        }
      }

      if (shouldScroll) {
        videoContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [clipPlaylist, localMuted, localVolume]
  );

  // Sorteia um clipe aleatório da playlist ou do Top 20
  const playRandomClipFromPlaylist = useCallback(() => {
    if (clipPlaylist.length > 0) {
      let candidates = clipPlaylist.filter((c) => c.id !== currentClip?.id);
      if (candidates.length === 0) candidates = clipPlaylist;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setCurrentTop20TrackId(null);
      startClipObjectInPlayer(chosen, 'random', false);
      return;
    }

    if (deezerTop20.length > 0) {
      let candidates = deezerTop20.filter((t) => t.id !== currentTop20TrackId);
      if (candidates.length === 0) candidates = deezerTop20;
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      playTop20TrackInClipPlayer(chosen, candidates, false);
    }
  }, [
    clipPlaylist,
    currentClip?.id,
    deezerTop20,
    currentTop20TrackId,
    startClipObjectInPlayer,
    playTop20TrackInClipPlayer,
  ]);

  // Sorteia uma música aleatória da lista atual do Top 20 e toca somente se houver clipe em vídeo
  const playRandomTrackFromTop20 = useCallback(
    (tracksList: DeezerChartTrack[], excludeTrackId?: number | null) => {
      if (!tracksList || tracksList.length === 0) return;

      let candidates = tracksList.filter((t) => t.id !== excludeTrackId);
      if (candidates.length === 0) candidates = tracksList;

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      playTop20TrackInClipPlayer(chosen, candidates, false);
    },
    [playTop20TrackInClipPlayer]
  );

  // Avança para o próximo clipe respeitando o modo atual (busca ou aleatório)
  const handleNextClip = useCallback(() => {
    setClipAutoRotateCountdown(CLIP_AUTO_SWITCH_SECONDS);
    if (clipPlaybackModeRef.current === 'search' && clipSearchResults.length > 0) {
      const currentIdx = clipSearchResults.findIndex((c) => c.id === currentClip?.id);
      const nextIdx = (currentIdx + 1) % clipSearchResults.length;
      playSearchedClipInPlayer(clipSearchResults[nextIdx], false);
      return;
    }
    playRandomClipFromPlaylist();
  }, [
    clipSearchResults,
    currentClip?.id,
    playSearchedClipInPlayer,
    playRandomClipFromPlaylist,
  ]);

  // Troca o clipe aleatoriamente após 60 segundos no Player de Clipes
  useEffect(() => {
    const rotateInterval = window.setInterval(() => {
      if (clipPlaybackModeRef.current !== 'random') return;

      setClipAutoRotateCountdown((prev) => {
        if (prev <= 1) {
          playRandomClipFromPlaylist();
          return CLIP_AUTO_SWITCH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(rotateInterval);
  }, [playRandomClipFromPlaylist]);

  const handleToggleClipPlay = useCallback(() => {
    if (!currentClip || !videoClipRef.current) return;
    const vid = videoClipRef.current;
    if (vid.paused) {
      if (previewAudioRef.current && !previewAudioRef.current.paused) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }
      vid.muted = localMuted;
      vid.volume = localMuted ? 0 : localVolume;
      vid
        .play()
        .then(() => {
          setIsClipPlaying(true);
          setClipAutoplayBlocked(false);
        })
        .catch(() => setIsClipPlaying(false));
    } else {
      vid.pause();
      setIsClipPlaying(false);
    }
  }, [currentClip, localMuted, localVolume]);

  const closeSharePopup = useCallback(() => {
    setSharePopup((prev) => {
      if (prev?.cardPreviewUrl) {
        URL.revokeObjectURL(prev.cardPreviewUrl);
      }
      return null;
    });
  }, []);

  const loadDeezerTop20 = useCallback(
    async (isManual = false, forceNewOnReload = true) => {
      if (isManual) {
        setIsRefreshingTop20(true);
        top20SeedRef.current += Math.floor(Math.random() * 97) + 13;
      } else {
        setLoadingTop20(true);
        if (forceNewOnReload) {
          top20SeedRef.current = Math.floor(Math.random() * 100000) + (Date.now() % 997);
        }
      }

      setTop20Countdown(60);

      try {
        try {
          const rawHist = localStorage.getItem(TOP20_HISTORY_STORAGE_KEY);
          if (rawHist) {
            const parsedHist = JSON.parse(rawHist);
            if (Array.isArray(parsedHist?.recentIds)) {
              recentTop20IdsRef.current = new Set<number>(parsedHist.recentIds.slice(-160));
            }
          }
        } catch {
          // Ignora erro de localStorage
        }

        const tracks = await fetchDiverseTop20FromDeezer(
          top20SeedRef.current,
          recentTop20IdsRef.current
        );

        if (tracks && tracks.length > 0) {
          setDeezerTop20(tracks);
          const nowLabel = new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          });
          setTop20UpdatedAt(nowLabel);

          const nextRecent = Array.from(
            new Set([...Array.from(recentTop20IdsRef.current), ...tracks.map((t) => t.id)])
          ).slice(-160);
          recentTop20IdsRef.current = new Set(nextRecent);

          try {
            localStorage.setItem(
              TOP20_HISTORY_STORAGE_KEY,
              JSON.stringify({ recentIds: nextRecent })
            );
          } catch {
            // Ignora erro de quota
          }

          // Na primeira carga, inicia automaticamente um clipe aleatório se ainda não houver um tocando
          if (!currentClip && clipPlaybackModeRef.current === 'random') {
            playRandomTrackFromTop20(tracks);
          }
        }
      } catch (err) {
        console.warn('Erro ao carregar Top 20 Músicas Rádio Jobs:', err);
      } finally {
        setLoadingTop20(false);
        setIsRefreshingTop20(false);
      }
    },
    [currentClip, playRandomTrackFromTop20]
  );

  useEffect(() => {
    loadDeezerTop20(false, true);

    const chartInterval = window.setInterval(() => {
      top20SeedRef.current += Math.floor(Math.random() * 131) + 29;
      loadDeezerTop20(true, false);
    }, TOP20_REFRESH_INTERVAL_MS);

    const countdownInterval = window.setInterval(() => {
      setTop20Countdown((prev) => (prev <= 1 ? 60 : prev - 1));
    }, 1000);

    return () => {
      window.clearInterval(chartInterval);
      window.clearInterval(countdownInterval);
    };
  }, [loadDeezerTop20]);

  const handlePlayTop20Preview = useCallback(
    (track: DeezerChartTrack, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();

      if (!track.previewUrl || !previewAudioRef.current) {
        return;
      }

      if (playingPreviewId === track.id && !isPlayingRecommendation) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
        return;
      }

      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      stopSpeaking();
      setIsPlayingRecommendation(false);
      setRecommendedTrack(null);

      if (videoClipRef.current && !videoClipRef.current.paused) {
        videoClipRef.current.pause();
        setIsClipPlaying(false);
      }

      if (audioRef.current && !audioRef.current.paused) {
        audioRef.current.pause();
        setLocalIsPlaying(false);
      }

      previewAudioRef.current.pause();
      previewAudioRef.current.src = track.previewUrl;
      previewAudioRef.current.currentTime = 0;
      previewAudioRef.current.volume = localMuted ? 0 : localVolume;
      previewAudioRef.current
        .play()
        .then(() => {
          setPlayingPreviewId(track.id);
        })
        .catch((err) => {
          console.warn('Não foi possível reproduzir a prévia Deezer:', err);
          setPlayingPreviewId(null);
        });
    },
    [playingPreviewId, isPlayingRecommendation, localMuted, localVolume]
  );

  const syncDeezerForStation = useCallback(
    async (station?: ExtendedRadioStation | null, forceRefresh = false) => {
      if (!station) return null;
      const key = station.stationuuid || station.name.trim().toLowerCase();
      setLoadingDeezerTrack(true);
      try {
        const track = await fetchDeezerTrackForStation(station, forceRefresh);
        if (track) {
          setDeezerTracksMap((prev) => ({
            ...prev,
            [key]: track,
          }));
        }
        return track;
      } catch (err) {
        console.warn('Falha ao consultar Deezer API:', err);
        return null;
      } finally {
        setLoadingDeezerTrack(false);
      }
    },
    []
  );

  const getStationListenersCount = useCallback(
    (stationuuid?: string): number => {
      if (!stationuuid) return defaultGlobalListeners;
      if (stationListenersMap[stationuuid] !== undefined) {
        return stationListenersMap[stationuuid];
      }
      const generated = generateRandomLiveListeners();
      setStationListenersMap((prev) => {
        if (prev[stationuuid] !== undefined) return prev;
        return { ...prev, [stationuuid]: generated };
      });
      return generated;
    },
    [stationListenersMap, defaultGlobalListeners]
  );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setDefaultGlobalListeners((prev) => fluctuateListenersCount(prev));

      setStationListenersMap((prev) => {
        const keys = Object.keys(prev);
        if (keys.length === 0) return prev;
        const updated = { ...prev };
        for (const uuid of keys) {
          updated[uuid] = fluctuateListenersCount(updated[uuid]);
        }
        return updated;
      });
    }, LISTENERS_UPDATE_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, []);

  const [resolvedCurrentDetails, setResolvedCurrentDetails] = useState<ExtendedRadioStation | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const [stationReactions, setStationReactions] = useState<Record<string, StationReactionData>>(() => {
    try {
      const saved = localStorage.getItem('radiojobs_station_reactions_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const getStationReaction = useCallback(
    (stationuuid: string): StationReactionData => {
      if (stationReactions[stationuuid]) {
        return stationReactions[stationuuid];
      }
      return generateInitialStationReactions(stationuuid);
    },
    [stationReactions]
  );

  const handleToggleReaction = useCallback(
    (stationuuid: string, type: 'like' | 'dislike', e: React.MouseEvent) => {
      e.stopPropagation();

      setStationReactions((prev) => {
        const current = prev[stationuuid] || generateInitialStationReactions(stationuuid);
        let { likes, dislikes, userReaction } = current;

        if (userReaction === type) {
          if (type === 'like') likes = Math.max(0, likes - 1);
          if (type === 'dislike') dislikes = Math.max(0, dislikes - 1);
          userReaction = null;
        } else {
          if (userReaction === 'like') likes = Math.max(0, likes - 1);
          if (userReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);

          if (type === 'like') likes += 1;
          if (type === 'dislike') dislikes += 1;
          userReaction = type;
        }

        const updated = {
          ...prev,
          [stationuuid]: { likes, dislikes, userReaction },
        };

        try {
          localStorage.setItem('radiojobs_station_reactions_v1', JSON.stringify(updated));
        } catch (err) {
          console.warn('Erro ao salvar curtidas no localStorage:', err);
        }

        return updated;
      });
    },
    []
  );

  const baseActiveStation: ExtendedRadioStation | null = currentStation || localActiveStation;
  const activeStation: ExtendedRadioStation | null = baseActiveStation
    ? {
        ...baseActiveStation,
        homepage:
          baseActiveStation.homepage ||
          (resolvedCurrentDetails?.stationuuid === baseActiveStation.stationuuid
            ? resolvedCurrentDetails.homepage
            : ''),
        city:
          baseActiveStation.city ||
          (resolvedCurrentDetails?.stationuuid === baseActiveStation.stationuuid
            ? resolvedCurrentDetails.city
            : ''),
        state:
          baseActiveStation.state ||
          (resolvedCurrentDetails?.stationuuid === baseActiveStation.stationuuid
            ? resolvedCurrentDetails.state
            : ''),
      }
    : null;

  const isAudioPlaying: boolean = currentStation ? Boolean(contextIsPlaying) : localIsPlaying;

  const activeDeezerTrack: DeezerNowPlaying | null = activeStation
    ? deezerTracksMap[activeStation.stationuuid || activeStation.name.trim().toLowerCase()] || null
    : null;

  useEffect(() => {
    if (!activeStation) return;

    syncDeezerForStation(activeStation, false);

    const refreshInterval = window.setInterval(() => {
      syncDeezerForStation(activeStation, true);
    }, 45000);

    return () => window.clearInterval(refreshInterval);
  }, [activeStation?.stationuuid, activeStation?.name, syncDeezerForStation]);

  useEffect(() => {
    if (!baseActiveStation?.stationuuid) {
      setResolvedCurrentDetails(null);
      return;
    }

    let cancelled = false;
    const loadActiveDetails = async () => {
      if (baseActiveStation.homepage && baseActiveStation.city && baseActiveStation.state) {
        setResolvedCurrentDetails(baseActiveStation);
        return;
      }

      const map = await fetchStationDetailsByUuids([baseActiveStation.stationuuid]);
      if (!cancelled && map[baseActiveStation.stationuuid]) {
        setResolvedCurrentDetails({
          ...baseActiveStation,
          ...map[baseActiveStation.stationuuid],
        });
      }
    };

    loadActiveDetails();
    return () => {
      cancelled = true;
    };
  }, [baseActiveStation?.stationuuid]);

  useEffect(() => {
    updateSocialMetaTags(activeStation, activeDeezerTrack);
  }, [activeStation, activeDeezerTrack]);

  const [brazilPool, setBrazilPool] = useState<ExtendedRadioStation[]>([]);
  const [brazilStations, setBrazilStations] = useState<ExtendedRadioStation[]>([]);
  const [isRefreshingBrazil, setIsRefreshingBrazil] = useState(false);

  const [popularPool, setPopularPool] = useState<ExtendedRadioStation[]>([]);
  const [popularStations, setPopularStations] = useState<ExtendedRadioStation[]>([]);
  const [isRefreshingPopular, setIsRefreshingPopular] = useState(false);

  const [featuredPool, setFeaturedPool] = useState<ExtendedRadioStation[]>([]);
  const [featuredStations, setFeaturedStations] = useState<ExtendedRadioStation[]>([]);
  const [isRefreshingFeatured, setIsRefreshingFeatured] = useState(false);

  const [stories, setStories] = useState(STORIES_DATA);

  const [playingNowPool, setPlayingNowPool] = useState<ExtendedRadioStation[]>([]);
  const [playingNowList, setPlayingNowList] = useState<ExtendedRadioStation[]>([]);
  const [loadingPlayingNow, setLoadingPlayingNow] = useState(true);
  const [isRefreshingPlayingNow, setIsRefreshingPlayingNow] = useState(false);

  useEffect(() => {
    if (!playingNowList || playingNowList.length === 0) return;
    let cancelled = false;

    const loadBatchDeezer = async () => {
      for (const st of playingNowList) {
        if (cancelled) break;
        const key = st.stationuuid || st.name.trim().toLowerCase();
        if (!deezerTracksMap[key]) {
          const track = await fetchDeezerTrackForStation(st, false);
          if (!cancelled && track) {
            setDeezerTracksMap((prev) => ({ ...prev, [key]: track }));
          }
        }
      }
    };

    loadBatchDeezer();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playingNowList]);

  const [loadingPopular, setLoadingPopular] = useState(false);
  const [loadingBrazil, setLoadingBrazil] = useState(false);

  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [tagStations, setTagStations] = useState<ExtendedRadioStation[]>([]);
  const [loadingTag, setLoadingTag] = useState(false);

  const [selectedGenre, setSelectedGenre] = useState<{ name: string; tag: string } | null>(null);
  const [genreStations, setGenreStations] = useState<ExtendedRadioStation[]>([]);
  const [loadingGenre, setLoadingGenre] = useState(false);

  const [selectedState, setSelectedState] = useState<{ uf: string; name: string; query: string } | null>(null);
  const [stateStations, setStateStations] = useState<ExtendedRadioStation[]>([]);
  const [loadingState, setLoadingState] = useState(false);
  const [stateFilterText, setStateFilterText] = useState('');

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = localMuted ? 0 : localVolume;
    }
    if (adAudioRef.current) {
      adAudioRef.current.volume = localMuted ? 0 : localVolume;
    }
    if (previewAudioRef.current) {
      previewAudioRef.current.volume = localMuted ? 0 : localVolume;
    }
    if (videoClipRef.current) {
      videoClipRef.current.muted = localMuted;
      videoClipRef.current.volume = localMuted ? 0 : localVolume;
    }
  }, [localVolume, localMuted]);

  useEffect(() => {
    return () => {
      if (adTimerRef.current) {
        window.clearInterval(adTimerRef.current);
      }
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
      }
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (currentStation && audioRef.current && !isPlayingAd && !isPlayingRecommendation) {
      audioRef.current.pause();
      setLocalActiveStation(null);
      setLocalIsPlaying(false);
    }
  }, [currentStation, isPlayingAd, isPlayingRecommendation]);

  const startStationDirect = useCallback(
    async (station: ExtendedRadioStation) => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }
      if (videoClipRef.current && !videoClipRef.current.paused) {
        videoClipRef.current.pause();
        setIsClipPlaying(false);
      }

      syncDeezerForStation(station, false);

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
              'audio:not(#home-fallback-audio):not(#home-ad-audio):not(#deezer-preview-audio)'
            );
            if (!hasGlobalAudio) {
              playWithLocalPlayer(station);
            }
          }, 150);
          return;
        } catch (err) {
          console.warn('Fallback para player integrado:', err);
        }
      }

      await playWithLocalPlayer(station);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentStation, togglePlay, playStation, syncDeezerForStation]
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

      if (target) {
        startStationDirect(target);
      }
    },
    [pendingStation, startStationDirect]
  );

  const startPreRollAdForStation = useCallback(
    (station: ExtendedRadioStation) => {
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      stopSpeaking();
      setIsPlayingRecommendation(false);
      setRecommendedTrack(null);

      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }

      syncDeezerForStation(station, false);

      if (adTimerRef.current) {
        window.clearInterval(adTimerRef.current);
        adTimerRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setLocalIsPlaying(false);

      const ad = PRE_ROLL_ADS[Math.floor(Math.random() * PRE_ROLL_ADS.length)];
      setCurrentAd(ad);
      setPendingStation(station);
      setAdElapsed(0);
      setAdRemaining(ad.durationSeconds);
      setIsPlayingAd(true);
      setAudioError(null);

      setTimeout(() => {
        if (adAudioRef.current) {
          adAudioRef.current.src = ad.audioUrl;
          adAudioRef.current.currentTime = 0;
          adAudioRef.current.volume = localMuted ? 0 : localVolume;
          adAudioRef.current.play().catch((err) => {
            console.warn('Autoplay do áudio do comercial bloqueado:', err);
          });
        }
      }, 50);

      const startTime = Date.now();
      adTimerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const remaining = Math.max(0, ad.durationSeconds - elapsed);
        setAdElapsed(elapsed);
        setAdRemaining(remaining);

        if (elapsed >= ad.durationSeconds) {
          finishAdAndPlayStation(station);
        }
      }, 250);
    },
    [localMuted, localVolume, finishAdAndPlayStation, syncDeezerForStation]
  );

  const finishRecommendationAndStartAd = useCallback(
    (stationToPlay?: ExtendedRadioStation | null) => {
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      stopSpeaking();
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingPreviewId(null);
      }

      const target = stationToPlay || pendingStation;
      setIsPlayingRecommendation(false);
      setRecommendedTrack(null);
      setRecElapsed(0);
      setRecRemaining(RECOMMENDATION_DURATION_SECONDS);

      if (target) {
        startPreRollAdForStation(target);
      }
    },
    [pendingStation, startPreRollAdForStation]
  );

  const startRecommendationForStation = useCallback(
    async (station: ExtendedRadioStation) => {
      if (recTimerRef.current) {
        window.clearInterval(recTimerRef.current);
        recTimerRef.current = null;
      }
      if (adTimerRef.current) {
        window.clearInterval(adTimerRef.current);
        adTimerRef.current = null;
      }
      stopSpeaking();

      if (audioRef.current) audioRef.current.pause();
      if (adAudioRef.current) adAudioRef.current.pause();
      if (previewAudioRef.current) previewAudioRef.current.pause();
      if (videoClipRef.current && !videoClipRef.current.paused) {
        videoClipRef.current.pause();
        setIsClipPlaying(false);
      }

      setLocalIsPlaying(false);
      setIsPlayingAd(false);
      setCurrentAd(null);
      setPlayingPreviewId(null);
      setAudioError(null);

      const tracksWithPreview = deezerTop20.filter((t) => Boolean(t.previewUrl));
      let chosenTrack: DeezerChartTrack | null = null;

      if (tracksWithPreview.length > 0) {
        chosenTrack =
          tracksWithPreview[Math.floor(Math.random() * tracksWithPreview.length)];
      } else {
        const stationTrack = await syncDeezerForStation(station, false);
        if (stationTrack && stationTrack.previewUrl) {
          chosenTrack = {
            id: stationTrack.trackId,
            rank: 1,
            title: stationTrack.title,
            artist: stationTrack.artist,
            albumTitle: stationTrack.albumTitle,
            coverUrl: stationTrack.coverUrl,
            previewUrl: stationTrack.previewUrl,
          };
        }
      }

      if (!chosenTrack || !chosenTrack.previewUrl) {
        startPreRollAdForStation(station);
        return;
      }

      setPendingStation(station);
      setRecommendedTrack(chosenTrack);
      setRecElapsed(0);
      setRecRemaining(RECOMMENDATION_DURATION_SECONDS);
      setIsPlayingRecommendation(true);

      speakRecommendation(
        `Nós indicamos a você: ${chosenTrack.title}, de ${chosenTrack.artist}.`
      );

      setTimeout(() => {
        if (previewAudioRef.current && chosenTrack?.previewUrl) {
          previewAudioRef.current.src = chosenTrack.previewUrl;
          previewAudioRef.current.currentTime = 0;
          previewAudioRef.current.volume = localMuted ? 0 : localVolume;
          previewAudioRef.current
            .play()
            .then(() => {
              setPlayingPreviewId(chosenTrack!.id);
            })
            .catch((err) => {
              console.warn('Autoplay da prévia bloqueado:', err);
            });
        }
      }, 150);

      const startTime = Date.now();
      recTimerRef.current = window.setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const remaining = Math.max(0, RECOMMENDATION_DURATION_SECONDS - elapsed);
        setRecElapsed(elapsed);
        setRecRemaining(remaining);

        if (elapsed >= RECOMMENDATION_DURATION_SECONDS) {
          finishRecommendationAndStartAd(station);
        }
      }, 250);
    },
    [
      deezerTop20,
      localMuted,
      localVolume,
      syncDeezerForStation,
      startPreRollAdForStation,
      finishRecommendationAndStartAd,
    ]
  );

  const handleShareStation = useCallback(
    async (
      platform: SocialPlatform,
      targetStation?: ExtendedRadioStation | null,
      e?: React.MouseEvent,
      customTrackLabel?: string,
      customCoverUrl?: string
    ) => {
      if (e) e.stopPropagation();

      const stationToShare = targetStation || activeStation;
      const stationKey = stationToShare
        ? stationToShare.stationuuid || stationToShare.name.trim().toLowerCase()
        : '';
      const stationTrack = stationKey ? deezerTracksMap[stationKey] : null;

      const stationName = stationToShare?.name?.trim() || 'Rádio Jobs';
      const radioLogoUrl =
        stationToShare?.favicon && stationToShare.favicon.startsWith('http')
          ? stationToShare.favicon
          : RADIOJOBS_BRAND_LOGO;

      const stationLogoUrl = customCoverUrl || stationTrack?.coverUrl || radioLogoUrl;
      const locationLabel = formatStationLocation(stationToShare);
      const listenersCountFormatted = getStationListenersCount(
        stationToShare?.stationuuid
      ).toLocaleString('pt-BR');

      updateSocialMetaTags(stationToShare, stationTrack);

      const shareUrl = `${SITE_SHARE_URL}/?radio=${encodeURIComponent(
        stationName
      )}&logo=${encodeURIComponent(stationLogoUrl)}&brandLogo=${encodeURIComponent(
        RADIOJOBS_BRAND_LOGO
      )}&qr=${encodeURIComponent(DONATION_QR_IMAGE_URL)}`;

      const artistTrackText =
        customTrackLabel ||
        (stationTrack ? `${stationTrack.artist} - ${stationTrack.title}` : undefined);
      const trackText = artistTrackText ? ` — Tocando "${artistTrackText}"` : '';

      const shareText = `📻 Estou ouvindo ${stationName} (${locationLabel})${trackText} ao vivo com ${listenersCountFormatted} ouvintes na Rádio Jobs!\n\n💚 Ajude a manter a Rádio Jobs no ar com uma doação de R$ 10,00 (QR Code: ${DONATION_QR_IMAGE_URL}):`;
      const fullMessage = `${shareText} ${shareUrl}`;
      const filename = `radiojobs-${stationName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;

      setPreparingShare(true);

      const cardBlob = await generateShareCardBlob(
        stationName,
        stationLogoUrl,
        radioLogoUrl,
        listenersCountFormatted,
        artistTrackText
      );

      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(fullMessage);
          copied = true;
        }
      } catch (err) {
        console.warn('Não foi possível copiar automaticamente:', err);
      }

      const cardPreviewUrl = cardBlob ? URL.createObjectURL(cardBlob) : null;

      setSharePopup((prev) => {
        if (prev?.cardPreviewUrl) URL.revokeObjectURL(prev.cardPreviewUrl);
        return {
          platform,
          stationName,
          stationLogoUrl,
          radioLogoUrl,
          artistTrackText,
          locationLabel,
          listenersCountFormatted,
          shareUrl,
          shareText,
          fullMessage,
          filename,
          cardBlob,
          cardPreviewUrl,
          copied,
        };
      });

      setPreparingShare(false);
    },
    [activeStation, deezerTracksMap, getStationListenersCount]
  );

  const handleConfirmRealShare = useCallback(
    async (payload: SharePopupPayload) => {
      if (payload.cardBlob) {
        const file = new File([payload.cardBlob], payload.filename, { type: 'image/png' });
        const canShareFile =
          typeof navigator !== 'undefined' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file] });

        if (canShareFile && (payload.platform === 'instagram' || payload.platform === 'whatsapp')) {
          try {
            await navigator.share({
              title: `Rádio Jobs - ${payload.stationName}`,
              text: payload.fullMessage,
              files: [file],
            });
            setShareFeedback(`Compartilhamento enviado via ${SOCIAL_PLATFORM_META[payload.platform].label}!`);
            setTimeout(() => setShareFeedback(null), 5000);
            return;
          } catch {
            // Continua para o link direto da rede social
          }
        }
      }

      const intentUrl = buildPlatformShareIntentUrl(
        payload.platform,
        payload.shareUrl,
        payload.shareText,
        payload.fullMessage
      );
      if (intentUrl) {
        window.open(intentUrl, '_blank', 'noopener,noreferrer,width=660,height=580');
      }

      setShareFeedback(
        `Abrindo ${SOCIAL_PLATFORM_META[payload.platform].label} para ${SITE_SHARE_URL}. Texto copiado e card pronto!`
      );
      setTimeout(() => setShareFeedback(null), 6000);
    },
    []
  );

  const renderLikeDislikeButtons = (station: ExtendedRadioStation, variant: 'square' | 'card' = 'card') => {
    const reaction = getStationReaction(station.stationuuid);
    const isLiked = reaction.userReaction === 'like';
    const isDisliked = reaction.userReaction === 'dislike';

    if (variant === 'square') {
      return (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={(e) => handleToggleReaction(station.stationuuid, 'like', e)}
            aria-label={`Curtir ${station.name}`}
            title="Curtir esta rádio"
            className={`flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
              isLiked
                ? 'bg-green-600 text-white shadow-xs'
                : 'bg-white/90 text-gray-800 hover:bg-green-500 hover:text-white'
            }`}
          >
            <ThumbsUp className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
            <span>{formatReactionCount(reaction.likes)}</span>
          </button>

          <button
            type="button"
            onClick={(e) => handleToggleReaction(station.stationuuid, 'dislike', e)}
            aria-label={`Descurtir ${station.name}`}
            title="Descurtir esta rádio"
            className={`inline-flex items-center justify-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
              isDisliked
                ? 'bg-red-600 text-white shadow-xs'
                : 'bg-white/90 text-gray-700 hover:bg-red-500 hover:text-white'
            }`}
          >
            <ThumbsDown className={`w-3 h-3 ${isDisliked ? 'fill-current' : ''}`} />
            <span>{formatReactionCount(reaction.dislikes)}</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={(e) => handleToggleReaction(station.stationuuid, 'like', e)}
          aria-label={`Curtir ${station.name}`}
          title="Curtir esta rádio"
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
            isLiked
              ? 'bg-green-600 text-white shadow-xs'
              : 'bg-gray-100 text-gray-700 hover:bg-green-100 hover:text-green-700'
          }`}
        >
          <ThumbsUp className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
          <span>{formatReactionCount(reaction.likes)}</span>
        </button>

        <button
          type="button"
          onClick={(e) => handleToggleReaction(station.stationuuid, 'dislike', e)}
          aria-label={`Descurtir ${station.name}`}
          title="Descurtir esta rádio"
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold transition-all active:scale-95 ${
            isDisliked
              ? 'bg-red-600 text-white shadow-xs'
              : 'bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-700'
          }`}
        >
          <ThumbsDown className={`w-3 h-3 ${isDisliked ? 'fill-current' : ''}`} />
          <span>{formatReactionCount(reaction.dislikes)}</span>
        </button>
      </div>
    );
  };

  const renderShareButtonsBar = (station: ExtendedRadioStation, compact = false) => {
    const btnSize = compact ? 'w-6 h-6' : 'w-7 h-7';
    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
        title="Compartilhar esta rádio com capa e QR Code de R$ 10,00"
      >
        <button
          type="button"
          onClick={(e) => handleShareStation('whatsapp', station, e)}
          aria-label={`Compartilhar ${station.name} no WhatsApp`}
          title="Compartilhar no WhatsApp"
          className={`${btnSize} rounded-full bg-[#25D366]/15 text-[#16a34a] hover:bg-[#25D366] hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.whatsapp}
        </button>
        <button
          type="button"
          onClick={(e) => handleShareStation('facebook', station, e)}
          aria-label={`Compartilhar ${station.name} no Facebook`}
          title="Compartilhar no Facebook"
          className={`${btnSize} rounded-full bg-[#1877F2]/15 text-[#1877F2] hover:bg-[#1877F2] hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.facebook}
        </button>
        <button
          type="button"
          onClick={(e) => handleShareStation('x', station, e)}
          aria-label={`Compartilhar ${station.name} no X`}
          title="Compartilhar no X"
          className={`${btnSize} rounded-full bg-gray-900/10 text-gray-900 hover:bg-black hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.x}
        </button>
        <button
          type="button"
          onClick={(e) => handleShareStation('linkedin', station, e)}
          aria-label={`Compartilhar ${station.name} no LinkedIn`}
          title="Compartilhar no LinkedIn"
          className={`${btnSize} rounded-full bg-[#0A66C2]/15 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.linkedin}
        </button>
        <button
          type="button"
          onClick={(e) => handleShareStation('instagram', station, e)}
          aria-label={`Compartilhar ${station.name} no Instagram`}
          title="Compartilhar no Instagram"
          className={`${btnSize} rounded-full bg-pink-500/15 text-pink-600 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.instagram}
        </button>
      </div>
    );
  };

  const fetchLiveRadioBrowserPool = useCallback(async () => {
    setLoadingPlayingNow(true);
    const endpoint = '/stations/search?countrycode=BR&limit=60&order=clicktrend&reverse=true&hidebroken=true';

    const data = await queryRadioBrowserWithFallback<ExtendedRadioStation[]>(endpoint);

    if (Array.isArray(data) && data.length > 0) {
      const validStations = data
        .filter((st) => st && st.name && (st.url_resolved || st.url))
        .map((st) => ({
          ...st,
          homepage: st.homepage?.trim() || '',
          city: st.city?.trim() || '',
          state: st.state?.trim() || '',
        }));

      if (validStations.length > 0) {
        setPlayingNowPool(validStations);
        setPlayingNowList([...validStations].sort(() => Math.random() - 0.5).slice(0, 8));
      }
    }

    setLoadingPlayingNow(false);
  }, []);

  useEffect(() => {
    fetchLiveRadioBrowserPool();
  }, [fetchLiveRadioBrowserPool]);

  useEffect(() => {
    if (playingNowPool.length <= 8) return;
    const interval = setInterval(() => {
      setIsRefreshingPlayingNow(true);
      setTimeout(() => {
        setPlayingNowList((prevList) => pickDifferentStations(playingNowPool, prevList, 8));
        setIsRefreshingPlayingNow(false);
      }, 250);
    }, 25000);
    return () => clearInterval(interval);
  }, [playingNowPool]);

  useEffect(() => {
    if (brazilPool.length <= SECTION_DISPLAY_COUNT) return;
    const interval = setInterval(() => {
      setIsRefreshingBrazil(true);
      setTimeout(() => {
        setBrazilStations((prevList) =>
          pickDifferentStations(brazilPool, prevList, SECTION_DISPLAY_COUNT)
        );
        setIsRefreshingBrazil(false);
      }, 250);
    }, 25000);
    return () => clearInterval(interval);
  }, [brazilPool]);

  useEffect(() => {
    if (popularPool.length <= SECTION_DISPLAY_COUNT) return;
    const interval = setInterval(() => {
      setIsRefreshingPopular(true);
      setTimeout(() => {
        setPopularStations((prevList) =>
          pickDifferentStations(popularPool, prevList, SECTION_DISPLAY_COUNT)
        );
        setIsRefreshingPopular(false);
      }, 250);
    }, 25000);
    return () => clearInterval(interval);
  }, [popularPool]);

  useEffect(() => {
    if (featuredPool.length <= SECTION_DISPLAY_COUNT) return;
    const interval = setInterval(() => {
      setIsRefreshingFeatured(true);
      setTimeout(() => {
        setFeaturedStations((prevList) =>
          pickDifferentStations(featuredPool, prevList, SECTION_DISPLAY_COUNT)
        );
        setIsRefreshingFeatured(false);
      }, 250);
    }, 25000);
    return () => clearInterval(interval);
  }, [featuredPool]);

  const clearTagSearch = () => {
    setSelectedTag(null);
    setTagStations([]);
  };

  const handleTagClick = async (tagName: string) => {
    if (selectedTag === tagName) {
      clearTagSearch();
      return;
    }

    setSelectedTag(tagName);
    setLoadingTag(true);
    setTagStations([]);

    try {
      const data = await fetchStations(
        {
          name: tagName,
          country: 'Brazil',
        },
        24
      );
      const enriched = await enrichStationsWithRadioBrowser(data as ExtendedRadioStation[]);
      setTagStations(enriched);
    } catch (err) {
      console.error(`Erro ao buscar rádio ${tagName} no Brasil:`, err);
    } finally {
      setLoadingTag(false);
    }
  };

  const playWithLocalPlayer = async (station: ExtendedRadioStation) => {
    const streamUrl = station.url_resolved || station.url;
    if (!streamUrl || !audioRef.current) return;

    setAudioError(null);
    syncDeezerForStation(station, false);

    if (localActiveStation?.stationuuid === station.stationuuid) {
      if (localIsPlaying) {
        audioRef.current.pause();
        setLocalIsPlaying(false);
      } else {
        try {
          setLocalIsBuffering(true);
          await audioRef.current.play();
          setLocalIsPlaying(true);
        } catch (err) {
          console.error('Erro ao retomar rádio:', err);
          setAudioError('Não foi possível retomar esta transmissão.');
        } finally {
          setLocalIsBuffering(false);
        }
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
    } catch (err) {
      console.error('Erro ao reproduzir stream:', err);
      setLocalIsPlaying(false);
      setAudioError('Stream indisponível ou bloqueado pelo navegador. Tente outra rádio.');
    } finally {
      setLocalIsBuffering(false);
    }
  };

  const handlePlayNowClick = async (station: ExtendedRadioStation, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const isSameStation =
      currentStation?.stationuuid === station.stationuuid ||
      localActiveStation?.stationuuid === station.stationuuid;

    if (isSameStation && !isPlayingAd && !isPlayingRecommendation) {
      if (!isAudioPlaying) {
        setShowDonationModal(true);
      }
      await startStationDirect(station);
      return;
    }

    setShowDonationModal(true);
    startRecommendationForStation(station);
  };

  const formatStationSubtitle = (station: ExtendedRadioStation, track?: DeezerNowPlaying | null) => {
    if (track && track.title && track.artist) {
      return `${track.artist} - ${track.title}`;
    }
    if (station.tags && station.tags.trim().length > 0) {
      return station.tags
        .split(',')
        .slice(0, 3)
        .map((t) => t.trim())
        .filter(Boolean)
        .join(' • ');
    }
    return `Ao vivo • ${formatStationLocation(station)}`;
  };

  const renderSquareTilesGrid = (
    stationsList: ExtendedRadioStation[],
    isLoadingList: boolean,
    emptyText: string,
    skeletonCount = SECTION_DISPLAY_COUNT,
    extraGridClass = ''
  ) => {
    if (isLoadingList) {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
          {Array.from({ length: skeletonCount }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-square rounded-2xl bg-gray-200 animate-pulse border border-gray-100 shadow-sm"
            />
          ))}
        </div>
      );
    }

    if (!stationsList || stationsList.length === 0) {
      return (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center text-sm text-gray-500">
          {emptyText}
        </div>
      );
    }

    return (
      <div
        className={`grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4 ${extraGridClass}`}
      >
        {stationsList.map((station) => {
          const isSelected = activeStation?.stationuuid === station.stationuuid;
          const isStationPlaying =
            isSelected && isAudioPlaying && !isPlayingAd && !isPlayingRecommendation;
          const isStationBuffering =
            localActiveStation?.stationuuid === station.stationuuid && localIsBuffering;
          const homepageUrl = normalizeHomepageUrl(station.homepage);
          const locationLabel = formatStationLocation(station);
          const listenersCount = getStationListenersCount(station.stationuuid).toLocaleString('pt-BR');
          const stationKey = station.stationuuid || station.name.trim().toLowerCase();
          const deezerTrack = deezerTracksMap[stationKey] || null;
          const displayCover =
            (isSelected && deezerTrack?.coverUrl) || station.favicon || FALLBACK_RADIO_LOGO;

          return (
            <div
              key={station.stationuuid}
              onClick={(e) => handlePlayNowClick(station, e)}
              className={`group relative aspect-square rounded-2xl overflow-hidden cursor-pointer border transition-all duration-300 shadow-sm hover:shadow-xl bg-gray-900 ${
                isSelected
                  ? 'border-yellow-400 ring-2 ring-yellow-400/70'
                  : 'border-gray-200/80 hover:border-yellow-400'
              }`}
            >
              <img
                src={displayCover}
                alt={deezerTrack ? `${deezerTrack.artist} - ${deezerTrack.title}` : station.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = station.favicon || FALLBACK_RADIO_LOGO;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/40" />

              <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                <span
                  title={locationLabel}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/70 text-yellow-300 backdrop-blur-xs truncate max-w-[72%]"
                >
                  <MapPin className="w-2.5 h-2.5 text-yellow-400 flex-shrink-0" />
                  <span className="truncate">{locationLabel}</span>
                </span>

                {homepageUrl ? (
                  <a
                    href={homepageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    title={`Visitar site oficial: ${homepageUrl}`}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-white/90 text-gray-900 hover:bg-yellow-400 transition-colors flex-shrink-0"
                  >
                    <ExternalLink className="w-2.5 h-2.5" />
                    <span>Site</span>
                  </a>
                ) : isStationPlaying ? (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-green-600 text-white shadow-xs">
                    Tocando
                  </span>
                ) : null}
              </div>

              <button
                type="button"
                aria-label={isStationPlaying ? `Pausar ${station.name}` : `Ouvir ${station.name}`}
                onClick={(e) => handlePlayNowClick(station, e)}
                className={`absolute top-[31%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 ${
                  isSelected
                    ? 'bg-yellow-400 text-gray-950 scale-100 opacity-100'
                    : 'bg-white/95 text-gray-900 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 group-hover:scale-105'
                }`}
              >
                {isStationBuffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isStationPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              <div className="absolute bottom-0 inset-x-0 p-2 text-left flex flex-col gap-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600/90 text-white backdrop-blur-xs shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    <Users className="w-2.5 h-2.5" />
                    <span>{listenersCount} ouvintes</span>
                  </span>
                </div>

                <h3 className="text-xs sm:text-sm font-bold text-white truncate drop-shadow-xs">
                  {station.name.trim()}
                </h3>

                {isSelected && deezerTrack && (
                  <p className="text-[10px] font-semibold text-yellow-300 truncate">
                    ♪ {deezerTrack.artist} - {deezerTrack.title}
                  </p>
                )}

                {renderLikeDislikeButtons(station, 'square')}

                <div className="flex items-center justify-center bg-white/90 backdrop-blur-xs rounded-full px-1.5 py-0.5">
                  {renderShareButtonsBar(station, true)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderInteractiveCardsGrid = (
    stationsList: ExtendedRadioStation[],
    isLoadingList: boolean,
    emptyText: string,
    skeletonCount = 8,
    extraGridClass = ''
  ) => {
    if (isLoadingList) {
      return (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
          {Array.from({ length: skeletonCount }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl p-2.5 sm:p-3.5 border border-gray-100 shadow-sm flex flex-col gap-2.5 animate-pulse"
            >
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-xl bg-gray-200 flex-shrink-0" />
                <div className="w-full flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    if (!stationsList || stationsList.length === 0) {
      return (
        <div className="bg-white rounded-2xl p-6 border border-gray-100 text-center text-sm text-gray-500">
          {emptyText}
        </div>
      );
    }

    return (
      <div className={`grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 ${extraGridClass}`}>
        {stationsList.map((station) => {
          const isSelected = activeStation?.stationuuid === station.stationuuid;
          const isStationPlaying =
            isSelected && isAudioPlaying && !isPlayingAd && !isPlayingRecommendation;
          const isStationBuffering =
            localActiveStation?.stationuuid === station.stationuuid && localIsBuffering;
          const homepageUrl = normalizeHomepageUrl(station.homepage);
          const locationLabel = formatStationLocation(station);
          const listenersCount = getStationListenersCount(station.stationuuid).toLocaleString('pt-BR');
          const stationKey = station.stationuuid || station.name.trim().toLowerCase();
          const deezerTrack = deezerTracksMap[stationKey] || null;
          const cardImageSrc = deezerTrack?.coverUrl || station.favicon || FALLBACK_RADIO_LOGO;

          return (
            <div
              key={station.stationuuid}
              onClick={(e) => handlePlayNowClick(station, e)}
              className={`group rounded-2xl p-2.5 sm:p-3.5 border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-2.5 ${
                isSelected
                  ? 'bg-green-50/70 border-green-500 ring-2 ring-green-400/50 shadow-md'
                  : 'bg-white border-gray-100 shadow-sm hover:shadow-lg hover:border-green-400'
              }`}
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3.5">
                <div className="relative w-full aspect-square sm:w-16 sm:h-16 sm:aspect-auto rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm bg-gray-50">
                  <img
                    src={cardImageSrc}
                    alt={deezerTrack ? `${deezerTrack.artist} - ${deezerTrack.title}` : station.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = station.favicon || FALLBACK_RADIO_LOGO;
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />

                  <div className="sm:hidden absolute bottom-1.5 left-1.5 right-1.5 flex justify-start">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/75 text-white backdrop-blur-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      <Users className="w-2.5 h-2.5 text-red-400" />
                      <span>{listenersCount}</span>
                    </span>
                  </div>

                  <div
                    className={`absolute inset-0 transition-opacity flex items-center justify-center ${
                      isSelected
                        ? 'bg-green-900/55 opacity-100'
                        : 'bg-black/45 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    {isStationBuffering ? (
                      <Loader2 className="w-6 h-6 text-white animate-spin" />
                    ) : isStationPlaying ? (
                      <Pause className="w-6 h-6 text-white fill-white" />
                    ) : (
                      <Play className="w-6 h-6 text-white fill-white ml-0.5" />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 flex-1 min-w-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span
                        title={locationLabel}
                        className="text-[10px] sm:text-[11px] font-bold text-green-700 truncate flex items-center gap-1"
                      >
                        <MapPin className="w-3 h-3 text-green-600 flex-shrink-0" />
                        <span className="truncate">{locationLabel}</span>
                      </span>
                      <span className="hidden sm:inline text-[10px] text-gray-400 whitespace-nowrap">
                        {isStationPlaying
                          ? 'Ouvindo'
                          : station.bitrate
                          ? `${station.bitrate} kbps`
                          : 'Ao vivo'}
                      </span>
                    </div>

                    <h3
                      className={`text-xs sm:text-sm font-bold truncate transition-colors ${
                        isSelected ? 'text-green-800' : 'text-gray-900 group-hover:text-green-700'
                      }`}
                    >
                      {station.name.trim()}
                    </h3>

                    <div className="mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <Users className="w-2.5 h-2.5 text-red-600" />
                        <span>{listenersCount} ouvintes ao vivo</span>
                      </span>
                    </div>

                    <p
                      title={formatStationSubtitle(station, deezerTrack)}
                      className="text-[11px] sm:text-xs text-gray-600 font-medium truncate flex items-center gap-1 mt-0.5"
                    >
                      <Music className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                      <span className="truncate">{formatStationSubtitle(station, deezerTrack)}</span>
                    </p>

                    {homepageUrl && (
                      <a
                        href={homepageUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={`Abrir site oficial da rádio: ${homepageUrl}`}
                        className="mt-1 inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline max-w-full truncate"
                      >
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                        <span className="truncate">{formatDisplayDomain(homepageUrl)}</span>
                      </a>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={isStationPlaying ? `Pausar ${station.name}` : `Ouvir ${station.name}`}
                    onClick={(e) => handlePlayNowClick(station, e)}
                    className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-all shadow-sm active:scale-90 ${
                      isStationPlaying
                        ? 'bg-green-600 text-white hover:bg-green-700'
                        : 'bg-green-100 text-green-700 group-hover:bg-green-600 group-hover:text-white'
                    }`}
                  >
                    {isStationBuffering ? (
                      <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                    ) : isStationPlaying ? (
                      <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current" />
                    ) : (
                      <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 fill-current ml-0.5" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-2 border-t border-gray-100 flex flex-wrap items-center justify-between gap-1.5">
                {renderLikeDislikeButtons(station, 'card')}
                {renderShareButtonsBar(station, true)}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const handleGenreClick = async (genre: { name: string; tag: string }) => {
    if (selectedGenre?.tag === genre.tag) {
      setSelectedGenre(null);
      setGenreStations([]);
      return;
    }

    setSelectedGenre(genre);
    setLoadingGenre(true);
    setGenreStations([]);

    try {
      const data = await fetchStations(
        {
          tag: genre.tag,
          country: 'Brazil',
        },
        24
      );
      const enriched = await enrichStationsWithRadioBrowser(data as ExtendedRadioStation[]);
      setGenreStations(enriched);
    } catch (err) {
      console.error(`Erro ao buscar gênero ${genre.name}:`, err);
    } finally {
      setLoadingGenre(false);
    }
  };

  const handleStateClick = async (stateObj: { uf: string; name: string; query: string }) => {
    if (selectedState?.uf === stateObj.uf) {
      setSelectedState(null);
      setStateStations([]);
      return;
    }

    setSelectedState(stateObj);
    setLoadingState(true);
    setStateStations([]);

    try {
      const data = await fetchStations(
        {
          state: stateObj.query,
          country: 'Brazil',
        },
        36
      );
      const enriched = await enrichStationsWithRadioBrowser(data as ExtendedRadioStation[]);
      setStateStations(enriched);
    } catch (err) {
      console.error(`Erro ao buscar rádios do estado ${stateObj.name}:`, err);
    } finally {
      setLoadingState(false);
    }
  };

  const filteredStates = BRAZIL_STATES.filter(
    (st) =>
      st.name.toLowerCase().includes(stateFilterText.toLowerCase()) ||
      st.uf.toLowerCase().includes(stateFilterText.toLowerCase())
  );

  useEffect(() => {
    document.title = 'Rádio Jobs - Ouça rádios brasileiras';
    updateSocialMetaTags(null, null);

    const shuffledStories = [...STORIES_DATA].sort(() => Math.random() - 0.5);
    setStories(shuffledStories);

    const CACHE_TTL = 1000 * 60 * 10;

    const getFromCache = (key: string) => {
      const cached = localStorage.getItem(key);
      if (!cached) return null;

      const parsed = JSON.parse(cached);
      const isValid = Date.now() - parsed.timestamp < CACHE_TTL;
      return isValid ? parsed.data : null;
    };

    const saveToCache = (key: string, data: any) => {
      localStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
    };

    const loadStations = async () => {
      setLoadingPopular(true);
      try {
        let poolData: ExtendedRadioStation[] | null = getFromCache('popularStationsPool60_v2');

        if (!poolData || poolData.length === 0) {
          const directData = await queryRadioBrowserWithFallback<ExtendedRadioStation[]>(
            '/stations/topclick?limit=60&hidebroken=true'
          );
          if (directData && directData.length > 0) {
            poolData = directData;
          } else {
            const fallbackData = await fetchStations({}, 60);
            poolData = await enrichStationsWithRadioBrowser(fallbackData as ExtendedRadioStation[]);
          }

          if (poolData && poolData.length > 0) {
            saveToCache('popularStationsPool60_v2', poolData);
          }
        }

        if (poolData && poolData.length > 0) {
          const validPool = poolData.filter((st) => st && st.name && (st.url_resolved || st.url));
          const initialPopular = [...validPool]
            .sort(() => Math.random() - 0.5)
            .slice(0, SECTION_DISPLAY_COUNT);
          const initialPopularIds = new Set(initialPopular.map((st) => st.stationuuid));

          const initialFeatured = pickDifferentStations(
            validPool,
            [],
            SECTION_DISPLAY_COUNT,
            initialPopularIds
          );

          setPopularPool(validPool);
          setPopularStations(initialPopular);

          setFeaturedPool(validPool);
          setFeaturedStations(initialFeatured);
        }
      } catch (err) {
        console.error('Erro ao carregar estações:', err);
      } finally {
        setLoadingPopular(false);
      }
    };

    const loadBrazilStations = async () => {
      setLoadingBrazil(true);
      try {
        let poolData: ExtendedRadioStation[] | null = getFromCache('brazilStationsPool60_v2');

        if (!poolData || poolData.length === 0) {
          const directData = await queryRadioBrowserWithFallback<ExtendedRadioStation[]>(
            '/stations/search?countrycode=BR&limit=60&order=votes&reverse=true&hidebroken=true'
          );
          if (directData && directData.length > 0) {
            poolData = directData;
          } else {
            const fallbackData = await fetchStations({ country: 'Brazil' }, 60);
            poolData = await enrichStationsWithRadioBrowser(fallbackData as ExtendedRadioStation[]);
          }

          if (poolData && poolData.length > 0) {
            saveToCache('brazilStationsPool60_v2', poolData);
          }
        }

        if (poolData && poolData.length > 0) {
          const validPool = poolData.filter((st) => st && st.name && (st.url_resolved || st.url));
          setBrazilPool(validPool);
          setBrazilStations(
            [...validPool].sort(() => Math.random() - 0.5).slice(0, SECTION_DISPLAY_COUNT)
          );
        }
      } catch (err) {
        console.error('Erro ao carregar rádios do Brasil:', err);
      } finally {
        setLoadingBrazil(false);
      }
    };

    loadStations();
    loadBrazilStations();
  }, []);

  const activeHomepageUrl = normalizeHomepageUrl(activeStation?.homepage);
  const activeListenersCount = getStationListenersCount(activeStation?.stationuuid).toLocaleString('pt-BR');
  const globalLiveListenersFormatted = defaultGlobalListeners.toLocaleString('pt-BR');
  const canSkipRec = isPlayingRecommendation && recElapsed >= RECOMMENDATION_SKIP_AFTER_SECONDS;
  const secondsUntilSkipRec = Math.max(0, RECOMMENDATION_SKIP_AFTER_SECONDS - recElapsed);
  const canSkipAd = isPlayingAd && currentAd ? adElapsed >= currentAd.skipAfterSeconds : false;
  const secondsUntilSkip = currentAd ? Math.max(0, currentAd.skipAfterSeconds - adElapsed) : 0;

  const activeStatusArtwork =
    activeDeezerTrack?.coverUrl || activeStation?.favicon || RADIOJOBS_BRAND_LOGO;

  // Lista exibida na playlist estilo YouTube (prioriza resultados de busca se estiver em modo busca)
  const displayedPlaylist =
    clipPlaybackMode === 'search' && clipSearchResults.length > 0
      ? clipSearchResults
      : clipPlaylist;

  return (
    <div className="flex flex-col pb-28">
      {/* POP-UP DE COMPARTILHAMENTO REAL */}
      {preparingShare && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-3 border border-green-400">
            <Loader2 className="w-5 h-5 animate-spin text-green-600" />
            <span className="text-sm font-bold text-gray-900">
              Gerando card com capa da rádio, ouvintes e QR Code R$ 10,00...
            </span>
          </div>
        </div>
      )}

      {sharePopup && (
        <div
          className="fixed inset-0 z-[105] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto"
          onClick={closeSharePopup}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-popup-title"
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border-2 border-yellow-400 overflow-hidden my-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={closeSharePopup}
              aria-label="Fechar pop-up de compartilhamento"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/20 hover:bg-red-600 text-white flex items-center justify-center transition"
            >
              <X size={18} />
            </button>

            <div className="bg-gradient-to-r from-green-800 via-green-700 to-emerald-700 px-5 py-4 text-white">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase bg-yellow-400 text-gray-950 mb-1.5">
                <Share2 className="w-3 h-3" />
                {SOCIAL_PLATFORM_META[sharePopup.platform].badgeText}
              </div>
              <h3 id="share-popup-title" className="text-lg sm:text-xl font-extrabold leading-tight">
                Ajude a Rádio Jobs com R$ 10,00 — Manutenção &amp; Ar 24h!
              </h3>
              <p className="text-xs sm:text-sm text-green-100 mt-1">
                Compartilhando para <strong className="text-yellow-300">{SITE_SHARE_URL}</strong> •{' '}
                {sharePopup.listenersCountFormatted} ouvintes ligados agora
              </p>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center bg-gray-50 rounded-2xl p-4 border border-gray-200">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-green-600 bg-white flex-shrink-0 shadow-sm">
                    <img
                      src={sharePopup.stationLogoUrl}
                      alt={sharePopup.stationName}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = sharePopup.radioLogoUrl;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <img
                      src={sharePopup.radioLogoUrl}
                      alt={`Logo ${sharePopup.stationName}`}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = RADIOJOBS_BRAND_LOGO;
                      }}
                      className="w-7 h-7 rounded-full object-cover border-2 border-yellow-400 absolute bottom-1 right-1 bg-white"
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-100 text-red-700 border border-red-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                      {sharePopup.listenersCountFormatted} ouvintes ao vivo
                    </span>
                    <h4 className="text-sm sm:text-base font-extrabold text-gray-900 truncate mt-1">
                      {sharePopup.stationName}
                    </h4>
                    <p className="text-xs text-gray-600 truncate">{sharePopup.locationLabel}</p>
                    {sharePopup.artistTrackText && (
                      <p className="text-xs font-semibold text-green-700 truncate mt-0.5">
                        ♪ {sharePopup.artistTrackText}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-center sm:justify-end gap-3">
                  <div className="text-right">
                    <p className="text-[11px] font-extrabold uppercase text-green-700">
                      QR Code Doação
                    </p>
                    <p className="text-sm font-black text-gray-900">R$ 10,00</p>
                    <p className="text-[10px] text-gray-500">radiojobs.com.br/qr2.png</p>
                  </div>
                  <div className="p-1.5 bg-white rounded-xl border-2 border-dashed border-green-600 shadow-xs">
                    <img
                      src={DONATION_QR_IMAGE_URL}
                      alt="QR Code para doação de R$ 10,00 na Rádio Jobs"
                      className="w-24 h-24 object-contain"
                    />
                  </div>
                </div>
              </div>

              {sharePopup.cardPreviewUrl && (
                <div className="bg-gray-900 rounded-2xl p-3 border border-gray-800 flex flex-col sm:flex-row items-center gap-3">
                  <img
                    src={sharePopup.cardPreviewUrl}
                    alt="Card gerado para compartilhamento"
                    className="w-28 h-28 rounded-xl object-cover border border-yellow-400/60 flex-shrink-0"
                  />
                  <div className="text-xs text-gray-200 space-y-1.5 flex-1">
                    <p className="font-bold text-yellow-300">
                      Card pronto com capa + QR Code R$ 10,00
                    </p>
                    <p className="text-gray-300 leading-snug">
                      {SOCIAL_PLATFORM_META[sharePopup.platform].hint}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {sharePopup.cardBlob && (
                        <button
                          type="button"
                          onClick={() => triggerBlobDownload(sharePopup.cardBlob!, sharePopup.filename)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-gray-950 font-bold text-xs transition"
                        >
                          <Download className="w-3.5 h-3.5" /> Baixar Card PNG
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(sharePopup.fullMessage);
                            setSharePopup((prev) => (prev ? { ...prev, copied: true } : null));
                          } catch {
                            // Ignora
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white font-bold text-xs transition"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        {sharePopup.copied ? 'Texto Copiado!' : 'Copiar Texto'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                {(['whatsapp', 'facebook', 'x', 'linkedin', 'instagram'] as SocialPlatform[]).map(
                  (plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => handleShareStation(plat, activeStation)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition ${
                        SOCIAL_PLATFORM_META[plat].buttonClass
                      } ${
                        sharePopup.platform === plat
                          ? 'ring-2 ring-yellow-400 ring-offset-2'
                          : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      {SocialIcons[plat]}
                      <span>{SOCIAL_PLATFORM_META[plat].label}</span>
                    </button>
                  )
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleConfirmRealShare(sharePopup)}
                  className={`flex-1 py-3 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition active:scale-95 ${
                    SOCIAL_PLATFORM_META[sharePopup.platform].buttonClass
                  }`}
                >
                  {SocialIcons[sharePopup.platform]}
                  <span>Compartilhar agora no {SOCIAL_PLATFORM_META[sharePopup.platform].label}</span>
                </button>
                <button
                  type="button"
                  onClick={closeSharePopup}
                  className="py-3 px-5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold text-sm transition"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* POP-UP DE DOAÇÃO R$ 10,00 */}
      {showDonationModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setShowDonationModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="donation-modal-title"
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border-2 border-yellow-400 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowDonationModal(false)}
              aria-label="Fechar aviso de doação"
              className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-red-100 text-gray-600 hover:text-red-600 flex items-center justify-center transition shadow-sm"
            >
              <X size={18} />
            </button>

            <div className="bg-gradient-to-r from-green-700 via-green-600 to-emerald-700 px-6 py-5 text-center text-white">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-400 text-gray-950 mb-2 shadow-md">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <h3 id="donation-modal-title" className="text-xl font-extrabold leading-tight">
                Ajude a manter a Rádio Jobs no ar!
              </h3>
              <p className="text-sm text-green-100 mt-1 font-medium">
                Sua rádio está carregando normalmente em segundo plano
              </p>
            </div>

            <div className="p-6 flex flex-col items-center text-center">
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed mb-4">
                Faça uma doação de <strong className="text-green-700 text-lg">R$ 10,00</strong> para
                continuarmos mantendo nossos servidores de rádio online no ar 24 horas por dia.
              </p>

              <div className="p-3 bg-gray-50 rounded-2xl border-2 border-dashed border-green-500 shadow-inner mb-5">
                <img
                  src={DONATION_QR_IMAGE_URL}
                  alt="QR Code para doação de R$ 10,00 na Rádio Jobs"
                  className="w-56 h-56 sm:w-64 sm:h-64 object-contain rounded-xl mx-auto"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowDonationModal(false)}
                className="w-full py-3 px-5 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold text-sm sm:text-base shadow-lg transition active:scale-95"
              >
                Fechar e continuar ouvindo
              </button>
            </div>
          </div>
        </div>
      )}

      {shareFeedback && (
        <div className="fixed top-4 right-4 z-50 max-w-md bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-green-500/40 flex items-center gap-3 animate-fade-in">
          <div className="w-8 h-8 rounded-full bg-green-600/20 text-green-400 flex items-center justify-center flex-shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm leading-snug">{shareFeedback}</p>
          <button
            type="button"
            onClick={() => setShareFeedback(null)}
            className="text-gray-400 hover:text-white ml-1"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <audio
        id="home-fallback-audio"
        ref={audioRef}
        preload="none"
        onPlaying={() => {
          setLocalIsPlaying(true);
          setLocalIsBuffering(false);
        }}
        onPause={() => setLocalIsPlaying(false)}
        onWaiting={() => setLocalIsBuffering(true)}
        onError={() => {
          setLocalIsPlaying(false);
          setLocalIsBuffering(false);
          setAudioError('Falha ao conectar ao sinal desta rádio. Tente outra emissora.');
        }}
      />

      <audio id="home-ad-audio" ref={adAudioRef} preload="none" />

      <audio
        id="deezer-preview-audio"
        ref={previewAudioRef}
        preload="none"
        onEnded={() => {
          setPlayingPreviewId(null);
          if (isPlayingRecommendation) {
            finishRecommendationAndStartAd();
          }
        }}
        onPause={() => {
          if (!isPlayingRecommendation) {
            setPlayingPreviewId(null);
          }
        }}
      />

      {/* 1. TAGS SUGESTIVAS DE RÁDIOS */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-2 md:mb-6 relative z-30 -mt-10 md:-mt-20">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-2">
          {SUGGESTED_TAGS.map((tag, index) => {
            const isActive = selectedTag === tag;
            return (
              <button
                key={index}
                onClick={() => handleTagClick(tag)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 whitespace-nowrap shadow-sm active:scale-95
                  ${
                    isActive
                      ? 'bg-green-600 text-white border border-green-700 shadow-md'
                      : 'bg-white border border-gray-200 text-gray-600 hover:border-green-500 hover:text-green-700 hover:bg-green-50'
                  }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </section>

      {/* 2. SEÇÃO DE RESULTADOS DA BUSCA POR NOME (TAG) */}
      {selectedTag && (
        <section className="w-full max-w-[1515px] mx-auto px-4 mb-8 animate-fade-in relative z-30">
          <div className="flex items-center justify-between mb-4 bg-green-50 p-4 rounded-xl border border-green-100">
            <h2 className="text-xl font-bold flex items-center text-gray-900">
              <Search className="text-green-600 mr-2 w-5 h-5" />
              Buscando no Brasil: <span className="text-green-700 ml-1">"{selectedTag}"</span>
            </h2>
            <button
              onClick={clearTagSearch}
              className="flex items-center gap-1 text-sm font-semibold text-gray-500 hover:text-red-500 transition-colors bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm"
            >
              <X size={16} /> Limpar
            </button>
          </div>

          {renderInteractiveCardsGrid(
            tagStations,
            loadingTag,
            `Nenhuma rádio brasileira encontrada com o nome "${selectedTag}".`,
            8
          )}
        </section>
      )}

      {/* 3. HERO BRASILEIRO */}
      <section className="w-full max-w-[1515px] mx-auto relative rounded-3xl overflow-hidden shadow-xl text-white aspect-[16/7] sm:aspect-[16/6] md:aspect-[16/5] mt-4 z-10">
        <Swiper
          modules={[Navigation, Pagination, Autoplay]}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000 }}
          loop={true}
          className="h-full w-full"
        >
          {[
            {
              href: 'https://radioliberdade.com.br',
              img: 'https://radiojobs.com.br/liberdadefm.png',
              alt: 'Muita musica boa',
              title: 'A Rádio Sertaneja do Brasil',
              text: 'Músicas de qualidade sertanejas',
            },
            {
              href: 'https://otimafm.com.br/',
              img: 'https://radiojobs.com.br/otima.png',
              alt: 'Música e Entretenimento',
              title: 'Se tá na Ótima tá bom demais',
              text: 'Músicas de qualidade sertanejas Brasileiras ',
            },
            {
              href: 'https://98fm.com.br/',
              img: 'https://radiojobs.com.br/98.png',
              alt: 'Música e som',
              title: 'So musica boa',
              text: 'Músicas de qualidade Brasileiras ',
            },
            {
              href: 'https://apple.com.br',
              img: 'https://radiojobs.com.br/jobs.png',
              alt: 'Música e tecnologia',
              title: 'Onde a Tradição Encontra o Futuro',
              text: 'A rádio brasileira se reinventa com tecnologia, mantendo viva a conexão entre voz, música e sentimento.',
            },
            {
              href: 'https://www.itatiaia.com.br/',
              img: 'https://radiojobs.com.br/itatiaia2026.png',
              alt: 'Notícias e Informação',
              title: 'A Rádio que da nóticia',
              text: 'E notícia de tudo ao vivo 24 horas rádio Itatiaia.',
            },
            {
              href: 'https://massa.com.br/fm/',
              img: 'https://radiojobs.com.br/massafm.png',
              alt: 'Muita musica boa',
              title: 'Todas as músicas que você quer',
              text: 'Notícias esportes e novidades.',
            },
            {
              href: 'https://radiodisney.com.br/',
              img: 'https://radiojobs.com.br/disneycamarote.png',
              alt: ' Música boa e divertidade',
              title: 'músicas que você quer',
              text: 'Notícias e novidades.',
            },
            {
              href: 'https://www.radiojobs.com.br/',
              img: 'https://radiojobs.com.br/jobs.jpeg',
              alt: 'Faça Sua Doação',
              title: 'Ajude com apenas 10,00 Reais',
              text: 'Toda ajuda e importante.',
            },
            {
              href: 'https://kiisfm.iheart.com/',
              img: 'https://radiojobs.com.br/kissfm.png',
              alt: 'Músicas Internacionais',
              title: 'Só as Melhores internacionais',
              text: '102.7 KIIS FM.',
            },
            {
              href: 'https://radiojobs.com.br/qrcodebonus.jpeg',
              img: 'https://radiojobs.com.br/qrcodebonus.jpeg',
              alt: 'Scaneie o QR Code',
              title: 'Sua doação e Importante',
              text: 'Doe Apenas 10,00 Reais.',
            },
            {
              href: 'https://www.alvoradafm.com.br',
              img: 'https://radiojobs.com.br/alvorada.png',
              alt: 'Ouça som de qualidade',
              title: 'Alvorada 94,9',
              text: 'Você sabe porque ouve',
            },
          ].map((slide, index) => (
            <SwiperSlide key={index}>
              <a
                href={slide.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block relative h-full w-full"
              >
                <img
                  src={slide.img}
                  alt={slide.alt}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="relative z-10 px-6 py-10 sm:px-8 sm:py-12 md:p-12 flex flex-col justify-center h-full bg-black/50">
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold drop-shadow-xl">{slide.title}</h2>
                  <p className="mt-4 text-base sm:text-lg md:text-xl max-w-xl text-white/90 drop-shadow-md">
                    {slide.text}
                  </p>
                </div>
              </a>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* 4. STORIES DE RÁDIOS */}
      <section className="px-2 mt-8 mb-8 relative z-20">
        <div className="hidden md:flex gap-3 md:gap-5 overflow-hidden justify-center">
          {stories.map((station, idx) => (
            <a
              key={idx}
              href={station.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex flex-col items-center cursor-pointer hover:scale-105 transition-transform duration-200 
                ${idx >= 14 ? 'hidden' : ''}`}
            >
              <div className="w-20 h-20 rounded-full border-4 border-yellow-400 overflow-hidden shadow-md flex-shrink-0">
                <img src={station.logo} alt={station.name} className="object-cover w-full h-full" />
              </div>
              <span className="text-sm text-gray-700 mt-2 text-center w-[80px] truncate block">
                {station.name}
              </span>
            </a>
          ))}
        </div>

        <div className="md:hidden flex gap-3 overflow-x-auto scrollbar-hide pb-4 snap-x">
          {stories.map((station, idx) => (
            <a
              key={idx}
              href={station.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center cursor-pointer hover:scale-105 transition-transform duration-200 snap-start"
            >
              <div className="w-14 h-14 rounded-full border-[3px] border-yellow-400 overflow-hidden shadow-md flex-shrink-0">
                <img src={station.logo} alt={station.name} className="object-cover w-full h-full" />
              </div>
              <span className="text-xs text-gray-700 mt-1.5 text-center w-[60px] truncate block">
                {station.name}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* BARRA DE STATUS DA RÁDIO TOCANDO AGORA */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-8">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col lg:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 w-full lg:w-auto">
            <img
              src={activeStatusArtwork}
              alt={
                activeDeezerTrack
                  ? `${activeDeezerTrack.artist} - ${activeDeezerTrack.title}`
                  : activeStation?.name || 'Rádio Jobs'
              }
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src =
                  activeStation?.favicon || RADIOJOBS_BRAND_LOGO;
              }}
              className="w-14 h-14 rounded-xl object-cover border border-gray-200 flex-shrink-0 shadow-xs"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-xs font-bold uppercase tracking-wider text-green-600">
                  {activeStation ? 'Música em alta nas Rádios' : 'Compartilhe a Rádio Jobs'}
                </p>

                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-50 text-red-600 border border-red-200">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                  </span>
                  <Users className="w-3 h-3 text-red-600" />
                  <span>{activeListenersCount} ouvintes ao vivo</span>
                </span>

                {activeStation && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200">
                    <MapPin className="w-3 h-3 text-green-600" />
                    {formatStationLocation(activeStation)}
                  </span>
                )}

                {activeStation && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-purple-50 text-purple-700 border border-purple-200">
                    Deezer Live
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base font-bold text-gray-900 truncate mt-0.5">
                {activeStation
                  ? activeStation.name.trim()
                  : 'Ouça rádios ao vivo em www.radiojobs.com.br'}
              </p>

              {activeStation && (
                <div className="mt-0.5 flex items-center gap-2 text-xs font-semibold text-gray-700 truncate">
                  {loadingDeezerTrack && !activeDeezerTrack ? (
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <Loader2 className="w-3 h-3 animate-spin text-purple-600" />
                      Buscando música e capa na Deezer...
                    </span>
                  ) : activeDeezerTrack ? (
                    <span className="inline-flex items-center gap-1.5 text-gray-800 truncate">
                      <Music className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                      <span className="truncate">
                        {activeDeezerTrack.artist} — <strong>{activeDeezerTrack.title}</strong>
                        {activeDeezerTrack.albumTitle ? ` (${activeDeezerTrack.albumTitle})` : ''}
                      </span>
                    </span>
                  ) : null}
                </div>
              )}

              {activeStation && activeHomepageUrl && (
                <a
                  href={activeHomepageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Site oficial: {formatDisplayDomain(activeHomepageUrl)}</span>
                </a>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
            {activeStation && (
              <button
                type="button"
                onClick={() => syncDeezerForStation(activeStation, true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-purple-600 text-white hover:bg-purple-700 transition shadow-xs"
                title="Atualizar música e capa via Deezer API"
              >
                <Music className="w-3.5 h-3.5" /> Atualizar Faixa
              </button>
            )}
            {activeStation && activeHomepageUrl && (
              <a
                href={activeHomepageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 transition shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Visitar Site da Rádio
              </a>
            )}
            <button
              type="button"
              onClick={(e) => handleShareStation('whatsapp', activeStation, e)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#25D366] text-white hover:opacity-90 transition shadow-xs"
            >
              {SocialIcons.whatsapp} WhatsApp
            </button>
            <button
              type="button"
              onClick={(e) => handleShareStation('facebook', activeStation, e)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#1877F2] text-white hover:opacity-90 transition shadow-xs"
            >
              {SocialIcons.facebook} Facebook
            </button>
            <button
              type="button"
              onClick={(e) => handleShareStation('x', activeStation, e)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-black text-white hover:opacity-85 transition shadow-xs"
            >
              {SocialIcons.x} X
            </button>
            <button
              type="button"
              onClick={(e) => handleShareStation('linkedin', activeStation, e)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0A66C2] text-white hover:opacity-90 transition shadow-xs"
            >
              {SocialIcons.linkedin} LinkedIn
            </button>
            <button
              type="button"
              onClick={(e) => handleShareStation('instagram', activeStation, e)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white hover:opacity-90 transition shadow-xs"
            >
              {SocialIcons.instagram} Instagram
            </button>
          </div>
        </div>
      </section>

      {/* FUNCIONALIDADES */}
      <section className="hidden md:grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 px-4 mb-10">
        {[
          { icon: <Radio size={30} className="md:w-9 md:h-9 text-green-600" />, title: 'Rádios para todos', text: 'Milhares de estações do Brasil e do mundo à sua disposição.' },
          { icon: <Headphones size={30} className="md:w-9 md:h-9 text-yellow-600" />, title: 'Fácil de usar', text: 'Clique, escute e curta sua estação preferida, sem complicações.' },
          { icon: <Heart size={30} className="md:w-9 md:h-9 text-red-500" />, title: 'Favoritas salvas', text: 'Guarde suas rádios preferidas para ouvir sempre que quiser.' },
          { icon: <Globe size={30} className="md:w-9 md:h-9 text-blue-500" />, title: 'Cobertura global', text: 'Além do Brasil, explore estações de todo o planeta.' },
        ].map((item, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-4 md:p-6 shadow-md hover:shadow-xl transition-transform duration-300 hover:-translate-y-1 flex md:block items-center md:items-start gap-4"
          >
            <div className="md:mb-4 flex-shrink-0">{item.icon}</div>
            <div>
              <h3 className="text-lg md:text-xl font-bold text-gray-800 mb-1 md:mb-2">{item.title}</h3>
              <p className="text-sm md:text-base text-gray-600 leading-snug">{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* SEÇÃO 1: TOCANDO AGORA NAS RÁDIOS */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-green-100 text-green-600">
              <Volume2 className="w-5 h-5 md:w-6 md:h-6" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-600"></span>
              </span>
            </div>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                Músicas que estão em alta nas Rádios
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-wider">
                  Ao Vivo
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Músicas e capas sincronizadas com a Rádio Jobs • Clique no botão Play para ouvir ao vivo
              </p>
            </div>
          </div>
        </div>

        {audioError && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs md:text-sm flex items-center justify-between">
            <span>{audioError}</span>
            <button onClick={() => setAudioError(null)} className="text-amber-700 hover:text-amber-950 ml-3">
              <X size={16} />
            </button>
          </div>
        )}

        {renderInteractiveCardsGrid(
          playingNowList,
          loadingPlayingNow,
          'Nenhuma rádio ao vivo disponível no momento.',
          8,
          `transition-opacity duration-300 ${isRefreshingPlayingNow ? 'opacity-40' : 'opacity-100'}`
        )}
      </section>

      {/* SEÇÃO 2: EXPLORE POR GÊNERO */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div>
            <h2 className="text-xl md:text-3xl font-bold flex items-center text-gray-900">
              <Disc className="text-yellow-500 mr-2 w-6 h-6 md:w-8 md:h-8" /> Explore por gênero
            </h2>
            <p className="text-xs md:text-sm text-gray-500 mt-0.5">
              Escolha seu estilo musical ou programação favorita para sintonizar
            </p>
          </div>
          {selectedGenre && (
            <button
              onClick={() => {
                setSelectedGenre(null);
                setGenreStations([]);
              }}
              className="flex items-center gap-1 text-xs md:text-sm font-semibold text-gray-600 hover:text-red-600 bg-white border border-gray-200 px-3 py-1.5 rounded-full shadow-sm transition"
            >
              <X size={15} /> Fechar filtro
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
          {GENRES_DATA.map((genre) => {
            const isSelected = selectedGenre?.tag === genre.tag;
            return (
              <button
                key={genre.id}
                onClick={() => handleGenreClick(genre)}
                className={`group relative overflow-hidden rounded-2xl p-4 text-left transition-all duration-200 border shadow-sm hover:shadow-md active:scale-[0.98] flex flex-col justify-between min-h-[92px]
                  ${
                    isSelected
                      ? 'bg-green-600 border-green-700 text-white ring-2 ring-green-400 ring-offset-1'
                      : 'bg-white border-gray-200/80 hover:border-green-500 text-gray-800'
                  }`}
              >
                <div
                  className={`absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b ${genre.accent} ${
                    isSelected ? 'opacity-0' : 'opacity-100'
                  }`}
                />

                <div className="flex items-start justify-between w-full pl-1">
                  <span
                    className={`font-bold text-sm md:text-base leading-tight transition-colors ${
                      isSelected ? 'text-white' : 'text-gray-900 group-hover:text-green-700'
                    }`}
                  >
                    {genre.name}
                  </span>
                  <div
                    className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-green-50 text-green-600 group-hover:bg-green-600 group-hover:text-white'
                    }`}
                  >
                    <Music className="w-3.5 h-3.5" />
                  </div>
                </div>

                <span
                  className={`text-[11px] font-medium mt-3 pl-1 block ${
                    isSelected ? 'text-green-100' : 'text-gray-500'
                  }`}
                >
                  {genre.count}
                </span>
              </button>
            );
          })}
        </div>

        {selectedGenre && (
          <div className="mt-6 bg-white rounded-2xl p-4 md:p-6 border border-green-200 shadow-md animate-fade-in">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-600"></span>
                Rádios de <span className="text-green-700">{selectedGenre.name}</span>
              </h3>
              <button
                onClick={() => {
                  setSelectedGenre(null);
                  setGenreStations([]);
                }}
                className="text-xs font-semibold text-gray-500 hover:text-red-500 flex items-center gap-1"
              >
                <X size={15} /> Limpar
              </button>
            </div>
            {renderInteractiveCardsGrid(
              genreStations,
              loadingGenre,
              `Nenhuma rádio encontrada para o gênero "${selectedGenre.name}".`,
              8
            )}
          </div>
        )}
      </section>

      {/* TOP 20 MÚSICAS RÁDIO JOBS */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 md:mb-6">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-green-100 text-green-600 flex-shrink-0">
              <Trophy className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" />
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-600"></span>
              </span>
            </div>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-900 flex items-center gap-2 flex-wrap">
                Top 20 Músicas Rádio Jobs
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-wider">
                  {TOP20_STYLE_QUERIES.length}+ Estilos
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-yellow-100 text-yellow-800 border border-yellow-300">
                  Atualiza em {top20Countdown}s
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5">
                Novas músicas de 20 estilos a cada 60s e ao atualizar • Selecionadas aleatoriamente para o Player de Clipes
                {top20UpdatedAt ? ` • Última: ${top20UpdatedAt}` : ''}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadDeezerTop20(true, true)}
            disabled={isRefreshingTop20 || loadingTop20}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-white hover:bg-green-50 text-green-700 border border-gray-200 hover:border-green-400 shadow-sm transition active:scale-95 disabled:opacity-60 self-start sm:self-auto"
            title="Sortear 20 novas músicas de estilos diferentes e atualizar o Player de Clipes"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingTop20 ? 'animate-spin' : ''}`} />
            <span>{isRefreshingTop20 ? 'Trocando estilos...' : 'Atualizar Ranking & Clipe'}</span>
          </button>
        </div>

        {loadingTop20 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {Array.from({ length: 20 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-2.5 sm:p-3.5 border border-gray-100 shadow-sm flex items-center gap-3 animate-pulse"
              >
                <div className="w-7 h-7 rounded-lg bg-gray-200 flex-shrink-0" />
                <div className="w-14 h-14 rounded-xl bg-gray-200 flex-shrink-0" />
                <div className="w-full flex-1 space-y-2">
                  <div className="h-3.5 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : deezerTop20.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center shadow-sm">
            <p className="text-sm text-gray-500">
              Não foi possível carregar o ranking da Deezer no momento.
            </p>
            <button
              type="button"
              onClick={() => loadDeezerTop20(true, true)}
              className="mt-3 px-4 py-1.5 rounded-full text-xs font-bold bg-green-600 text-white hover:bg-green-700 transition"
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 transition-opacity duration-300 ${
              isRefreshingTop20 ? 'opacity-50' : 'opacity-100'
            }`}
          >
            {deezerTop20.map((track) => {
              const isPreviewPlaying =
                playingPreviewId === track.id && !isPlayingRecommendation;
              const isPlayingInClip =
                clipPlaybackMode === 'random' && currentTop20TrackId === track.id;
              const badgeColor =
                track.rank === 1
                  ? 'bg-yellow-400 text-gray-950'
                  : track.rank === 2
                  ? 'bg-gray-200 text-gray-900'
                  : track.rank === 3
                  ? 'bg-amber-600 text-white'
                  : 'bg-green-100 text-green-700 border border-green-200';

              return (
                <div
                  key={track.id}
                  onClick={() => playTop20TrackInClipPlayer(track, deezerTop20, true)}
                  className={`group relative rounded-2xl p-2.5 sm:p-3.5 border transition-all duration-300 cursor-pointer flex items-center gap-2.5 sm:gap-3 ${
                    isPlayingInClip
                      ? 'bg-yellow-50/90 border-yellow-500 ring-2 ring-yellow-400/70 shadow-md'
                      : isPreviewPlaying
                      ? 'bg-green-50/80 border-green-600 ring-2 ring-green-400/60 shadow-md'
                      : 'bg-white border-gray-100 shadow-sm hover:shadow-lg hover:border-green-400'
                  }`}
                >
                  <span
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-xs sm:text-sm font-black flex-shrink-0 shadow-xs ${badgeColor}`}
                  >
                    {track.rank}
                  </span>

                  <div className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm bg-gray-50">
                    <img
                      src={track.coverUrl}
                      alt={`${track.artist} - ${track.title}`}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                      }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    <div
                      className={`absolute inset-0 transition-opacity flex items-center justify-center ${
                        isPlayingInClip
                          ? 'bg-black/55 opacity-100'
                          : 'bg-black/45 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      <Film className="w-5 h-5 text-yellow-300" />
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1 flex-wrap mb-0.5">
                      {track.genre && (
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold uppercase bg-green-50 text-green-700 border border-green-200/80 truncate">
                          {track.genre}
                        </span>
                      )}
                      {isPlayingInClip && (
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-yellow-400 text-gray-950">
                          No Player
                        </span>
                      )}
                    </div>
                    <h3
                      title={track.title}
                      className={`text-xs sm:text-sm font-bold truncate transition-colors ${
                        isPreviewPlaying ? 'text-green-800' : 'text-gray-900 group-hover:text-green-700'
                      }`}
                    >
                      {track.title}
                    </h3>
                    <p
                      title={track.artist}
                      className="text-[11px] sm:text-xs text-gray-600 font-medium truncate flex items-center gap-1 mt-0.5"
                    >
                      <Music className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                      <span className="truncate">{track.artist}</span>
                    </p>
                    <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          playTop20TrackInClipPlayer(track, deezerTop20, true);
                        }}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-yellow-400 text-gray-950 hover:bg-yellow-300 transition"
                      >
                        <Film className="w-2.5 h-2.5" />
                        Clipe
                      </button>
                      {track.previewUrl && (
                        <button
                          type="button"
                          onClick={(e) => handlePlayTop20Preview(track, e)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition ${
                            isPreviewPlaying
                              ? 'bg-green-600 text-white'
                              : 'bg-green-100 text-green-700 hover:bg-green-600 hover:text-white'
                          }`}
                        >
                          {isPreviewPlaying ? 'Pausar' : '30s'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* PLAYER DE CLIPES RÁDIO JOBS — ESTILO YOUTUBE COM PLAYLIST, TROCA ALEATÓRIA 60s E QR CODE APÓS 30 MIN */}
      <section ref={videoContainerRef} className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="rounded-3xl bg-[#0f0f0f] text-white border-2 border-yellow-400/90 shadow-2xl overflow-hidden">
          {/* CABEÇALHO + BUSCA INTELIGENTE */}
          <div className="px-4 sm:px-6 py-4 bg-gradient-to-r from-gray-950 via-green-950 to-slate-950 border-b border-white/10 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-md flex-shrink-0">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-xl font-extrabold text-white">
                      Player de Clipes Rádio Jobs
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        clipPlaybackMode === 'search'
                          ? 'bg-blue-600 text-white'
                          : 'bg-red-600 text-white'
                      }`}
                    >
                      {clipPlaybackMode === 'search' ? (
                        <>
                          <Search className="w-3 h-3" />
                          Busca Inteligente
                        </>
                      ) : (
                        <>
                          <Shuffle className="w-3 h-3" />
                          Troca aleatória em {clipAutoRotateCountdown}s
                        </>
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-red-600/20 text-red-200 border border-red-400/50">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                      </span>
                      <Users className="w-3 h-3 text-red-300" />
                      <span>{globalLiveListenersFormatted} assistindo</span>
                    </span>
                  </div>
                  <p className="text-xs text-green-200 flex items-center gap-2 flex-wrap mt-0.5">
                    <span>
                      {clipPlaybackMode === 'search'
                        ? 'Reproduzindo seu clipe pesquisado — a troca automática está pausada.'
                        : 'Clipes em vídeo de 30s da API do iTunes & Top 20 Deezer • Troca aleatória a cada 60 segundos.'}
                    </span>
                    {!showPlayerQrCode && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-yellow-300 font-semibold">
                        <Clock className="w-3 h-3" />
                        QR Code em {formatMinutesSeconds(qrCodeSecondsLeft)}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={playRandomClipFromPlaylist}
                  disabled={loadingClip}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-extrabold bg-yellow-400 hover:bg-yellow-300 text-gray-950 shadow-md transition active:scale-95 disabled:opacity-50"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>
                    {clipPlaybackMode === 'search'
                      ? 'Voltar aos Aleatórios'
                      : 'Trocar Agora'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const el = videoContainerRef.current;
                    if (el && el.requestFullscreen) {
                      el.requestFullscreen().catch(() => {});
                    }
                  }}
                  aria-label="Tela cheia do player de clipes"
                  className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* BARRA DE BUSCA INTELIGENTE DE VIDEOCLIPES */}
            <div ref={clipSearchBoxRef} className="relative w-full">
              <form onSubmit={handleClipSearchSubmit} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-yellow-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={clipSearchQuery}
                    onFocus={() => {
                      if (clipSearchQuery.trim().length >= 2) {
                        setShowClipSearchDropdown(true);
                      }
                    }}
                    onChange={(e) => {
                      setClipSearchQuery(e.target.value);
                      setShowClipSearchDropdown(true);
                    }}
                    placeholder="Buscar videoclipe de 30s (ex: Gusttavo Lima, Queen, Coldplay, Anitta)..."
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder:text-gray-300 focus:outline-none focus:border-yellow-400 focus:bg-white/15 transition"
                  />
                  {clipSearchQuery && (
                    <button
                      type="button"
                      onClick={() => {
                        setClipSearchQuery('');
                        setClipSearchResults([]);
                        setClipSearchError('');
                        setShowClipSearchDropdown(false);
                      }}
                      aria-label="Limpar busca de clipe"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSearchingClips || clipSearchQuery.trim().length < 2}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold bg-green-600 hover:bg-green-500 text-white transition active:scale-95 disabled:opacity-50 flex-shrink-0"
                >
                  {isSearchingClips ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Buscar Clipe</span>
                </button>
              </form>

              {/* DROPDOWN DE RESULTADOS DA BUSCA INTELIGENTE */}
              {showClipSearchDropdown && clipSearchQuery.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full mt-2 z-40 rounded-2xl bg-gray-950 border border-yellow-400/60 shadow-2xl overflow-hidden max-h-80 overflow-y-auto">
                  {isSearchingClips ? (
                    <div className="p-4 flex items-center justify-center gap-2 text-xs text-yellow-300 font-semibold">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Buscando videoclipes de 30s...</span>
                    </div>
                  ) : clipSearchResults.length > 0 ? (
                    <div className="divide-y divide-white/10">
                      {clipSearchResults.map((clip) => {
                        const isActiveSearchClip = currentClip?.id === clip.id;
                        return (
                          <button
                            key={clip.id}
                            type="button"
                            onClick={() => playSearchedClipInPlayer(clip, false)}
                            className={`w-full px-3.5 py-2.5 flex items-center gap-3 text-left transition ${
                              isActiveSearchClip
                                ? 'bg-yellow-400/20'
                                : 'hover:bg-white/10'
                            }`}
                          >
                            <img
                              src={clip.coverUrl || FALLBACK_RADIO_LOGO}
                              alt={`${clip.artist} - ${clip.title}`}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                              }}
                              className="w-14 h-9 rounded-md object-cover border border-white/20 flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-xs sm:text-sm font-bold text-white truncate">
                                {clip.title}
                              </p>
                              <p className="text-[11px] text-yellow-300 truncate">
                                {clip.artist} • {clip.genre}
                              </p>
                            </div>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-yellow-400 text-gray-950 flex-shrink-0">
                              <Play className="w-3 h-3 fill-current" />
                              Tocar
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-xs text-gray-300">
                      {clipSearchError || 'Nenhum videoclipe encontrado.'}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* CORPO ESTILO YOUTUBE: VÍDEO PRINCIPAL (ESQUERDA) + PLAYLIST ROLÁVEL (DIREITA) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* COLUNA PRINCIPAL DO VÍDEO */}
            <div className="lg:col-span-8 flex flex-col bg-[#0f0f0f]">
              <div className="relative bg-black aspect-video flex items-center justify-center overflow-hidden">
                {loadingClip ? (
                  <div className="flex flex-col items-center gap-2 text-green-300">
                    <Loader2 className="w-8 h-8 animate-spin" />
                    <span className="text-xs font-bold">
                      Carregando clipe em vídeo (30s)...
                    </span>
                  </div>
                ) : currentClip ? (
                  <>
                    <video
                      ref={videoClipRef}
                      playsInline
                      controls
                      autoPlay
                      muted={localMuted}
                      poster={currentClip.coverUrl}
                      onPlay={() => setIsClipPlaying(true)}
                      onPause={() => setIsClipPlaying(false)}
                      onEnded={() => {
                        // Continua na tela ou avança se desejar; a troca aleatória garantida ocorre a cada 60s
                        if (videoClipRef.current && clipPlaybackModeRef.current === 'random') {
                          videoClipRef.current.currentTime = 0;
                          videoClipRef.current.play().catch(() => {});
                        }
                      }}
                      onError={handleNextClip}
                      className="w-full h-full object-contain bg-black"
                    />

                    {clipAutoplayBlocked && (
                      <button
                        type="button"
                        onClick={() => {
                          setLocalMuted(false);
                          if (videoClipRef.current) {
                            videoClipRef.current.muted = false;
                            videoClipRef.current.volume = localVolume;
                            videoClipRef.current.play().catch(() => {});
                          }
                          setClipAutoplayBlocked(false);
                        }}
                        className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold bg-yellow-400 text-gray-950 shadow-lg hover:bg-yellow-300 transition z-20"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        Ativar som do clipe
                      </button>
                    )}

                    {/* QR CODE https://radiojobs.com.br/qr2.png — APARECE SOMENTE APÓS 30 MINUTOS */}
                    {showPlayerQrCode && (
                      <div className="absolute bottom-14 right-3 z-30 bg-white/95 text-gray-950 p-2 rounded-2xl border-2 border-yellow-400 shadow-2xl flex flex-col items-center animate-fade-in">
                        <button
                          type="button"
                          onClick={() => setShowPlayerQrCode(false)}
                          aria-label="Fechar QR Code"
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-600 text-white flex items-center justify-center shadow hover:bg-red-700"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <img
                          src={DONATION_QR_IMAGE_URL}
                          alt="QR Code para doação de R$ 10,00 na Rádio Jobs"
                          className="w-24 h-24 sm:w-28 sm:h-28 object-contain rounded-lg"
                        />
                        <span className="text-[10px] font-black text-green-800 mt-1 text-center leading-tight">
                          Apoie com R$ 10,00
                        </span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-sm text-gray-300 p-6 text-center space-y-3">
                    <p>{clipStatusMessage || 'Nenhum clipe em vídeo disponível no momento.'}</p>
                    <button
                      type="button"
                      onClick={playRandomClipFromPlaylist}
                      className="px-4 py-2 rounded-full text-xs font-extrabold bg-yellow-400 text-gray-950 hover:bg-yellow-300 transition"
                    >
                      Buscar outro clipe
                    </button>
                  </div>
                )}
              </div>

              {/* INFORMAÇÕES E CONTROLES ABAIXO DO VÍDEO (ESTILO YOUTUBE) */}
              {currentClip && (
                <div className="p-4 sm:p-5 border-t border-white/10 bg-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      src={currentClip.coverUrl || FALLBACK_RADIO_LOGO}
                      alt={`${currentClip.artist} - ${currentClip.title}`}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                      }}
                      className="w-12 h-12 rounded-full object-cover border-2 border-yellow-400 flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-base sm:text-lg font-extrabold text-white truncate">
                        {currentClip.title}
                      </h4>
                      <div className="flex items-center gap-2 flex-wrap text-xs text-gray-300">
                        <span className="text-yellow-300 font-bold">{currentClip.artist}</span>
                        <span>•</span>
                        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold uppercase text-green-300">
                          {currentClip.genre} • {currentClip.sourceLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      type="button"
                      onClick={handleToggleClipPlay}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-extrabold bg-green-600 hover:bg-green-500 text-white transition active:scale-95"
                    >
                      {isClipPlaying ? (
                        <>
                          <Pause className="w-4 h-4 fill-current" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          <span>Tocar</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleNextClip}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold bg-white/10 hover:bg-white/20 text-white transition"
                    >
                      <SkipForward className="w-4 h-4" />
                      <span>Próximo</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Barra de progresso da troca aleatória de 60s */}
              {clipPlaybackMode === 'random' && (
                <div className="h-1 w-full bg-white/10">
                  <div
                    className="h-full bg-yellow-400 transition-all duration-1000 linear"
                    style={{
                      width: `${Math.min(
                        100,
                        ((CLIP_AUTO_SWITCH_SECONDS - clipAutoRotateCountdown) /
                          CLIP_AUTO_SWITCH_SECONDS) *
                          100
                      )}%`,
                    }}
                  />
                </div>
              )}
            </div>

            {/* COLUNA DIREITA: PLAYLIST ESTILO YOUTUBE */}
            <div className="lg:col-span-4 flex flex-col bg-[#121212] border-t lg:border-t-0 lg:border-l border-white/10 max-h-[540px] lg:max-h-[560px]">
              <div className="px-4 py-3 border-b border-white/10 bg-[#181818] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <ListVideo className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-extrabold text-white truncate">
                      {clipPlaybackMode === 'search'
                        ? 'Resultados da Busca'
                        : 'Playlist de Clipes (30s)'}
                    </h4>
                    <p className="text-[11px] text-gray-400 truncate">
                      {displayedPlaylist.length} clipes • Troca aleatória em {clipAutoRotateCountdown}s
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={loadClipPlaylistFromItunes}
                  disabled={loadingClipPlaylist}
                  title="Atualizar playlist de clipes"
                  className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-yellow-300 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingClipPlaylist ? 'animate-spin' : ''}`} />
                </button>
              </div>

              {/* Lista rolável de clipes */}
              <div className="flex-1 overflow-y-auto divide-y divide-white/5">
                {loadingClipPlaylist && displayedPlaylist.length === 0 ? (
                  <div className="p-6 flex flex-col items-center justify-center gap-2 text-xs text-gray-400">
                    <Loader2 className="w-5 h-5 animate-spin text-yellow-400" />
                    <span>Montando playlist do iTunes...</span>
                  </div>
                ) : displayedPlaylist.length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400">
                    Nenhum clipe na playlist ainda.
                  </div>
                ) : (
                  displayedPlaylist.map((clip, idx) => {
                    const isActive = currentClip?.id === clip.id;
                    return (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => {
                          setCurrentTop20TrackId(null);
                          startClipObjectInPlayer(
                            clip,
                            clipPlaybackMode === 'search' ? 'search' : 'random',
                            false
                          );
                        }}
                        className={`w-full px-3 py-2.5 flex items-center gap-3 text-left transition ${
                          isActive
                            ? 'bg-yellow-400/15 border-l-4 border-yellow-400'
                            : 'hover:bg-white/10'
                        }`}
                      >
                        <span className="text-[11px] font-bold text-gray-500 w-4 text-center flex-shrink-0">
                          {isActive ? (
                            <Play className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400 mx-auto" />
                          ) : (
                            idx + 1
                          )}
                        </span>

                        <div className="relative w-24 h-14 rounded-lg overflow-hidden bg-black flex-shrink-0 border border-white/10">
                          <img
                            src={clip.coverUrl || FALLBACK_RADIO_LOGO}
                            alt={`${clip.artist} - ${clip.title}`}
                            onError={(e) => {
                              (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                            }}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-1 right-1 px-1 py-0.5 rounded bg-black/85 text-[9px] font-bold text-white">
                            0:30
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-xs font-bold line-clamp-2 leading-snug ${
                              isActive ? 'text-yellow-300' : 'text-white'
                            }`}
                          >
                            {clip.title}
                          </p>
                          <p className="text-[11px] text-gray-400 truncate mt-0.5">
                            {clip.artist}
                          </p>
                          <span className="inline-block text-[9px] uppercase font-bold text-green-400 mt-0.5">
                            {clip.genre}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Bloco do QR Code no rodapé da playlist (só aparece após 30 minutos) */}
              {showPlayerQrCode && (
                <div className="p-3 bg-gradient-to-r from-green-950 to-gray-950 border-t border-yellow-400/50 flex items-center gap-3">
                  <img
                    src={DONATION_QR_IMAGE_URL}
                    alt="QR Code para doação de R$ 10,00 na Rádio Jobs"
                    className="w-16 h-16 rounded-lg bg-white p-1 object-contain flex-shrink-0 border border-yellow-400"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-yellow-300">
                      Apoie a Rádio Jobs!
                    </p>
                    <p className="text-[11px] text-green-100 leading-tight mt-0.5">
                      Doe R$ 10,00 escaneando o QR Code para manter a rádio no ar 24h.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: RÁDIOS POR ESTADO */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="bg-white rounded-3xl p-5 md:p-8 shadow-md border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl md:text-3xl font-bold flex items-center text-gray-900">
                <MapPin className="text-green-600 mr-2 w-6 h-6 md:w-8 md:h-8" /> Rádios por estado
              </h2>
              <p className="text-xs md:text-sm text-gray-500 mt-1">
                Selecione um estado brasileiro para ouvir as emissoras locais da sua região
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={stateFilterText}
                onChange={(e) => setStateFilterText(e.target.value)}
                placeholder="Filtrar estado ou UF (ex: MG, SP)..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-green-500 focus:bg-white transition"
              />
              {stateFilterText && (
                <button
                  onClick={() => setStateFilterText('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7 gap-2.5">
            {filteredStates.map((st) => {
              const isSelected = selectedState?.uf === st.uf;
              return (
                <button
                  key={st.uf}
                  onClick={() => handleStateClick(st)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all duration-200 active:scale-95
                    ${
                      isSelected
                        ? 'bg-green-600 border-green-700 text-white shadow-md'
                        : 'bg-gray-50/80 border-gray-200/80 hover:bg-green-50 hover:border-green-500 text-gray-700'
                    }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold flex-shrink-0 transition-colors
                      ${
                        isSelected
                          ? 'bg-yellow-400 text-gray-900'
                          : 'bg-white text-green-700 border border-gray-200 shadow-2xs'
                      }`}
                  >
                    {st.uf}
                  </span>
                  <span
                    className={`text-xs font-semibold truncate ${
                      isSelected ? 'text-white' : 'text-gray-800'
                    }`}
                  >
                    {st.name}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredStates.length === 0 && (
            <p className="text-center text-sm text-gray-500 py-4">
              Nenhum estado encontrado para "{stateFilterText}".
            </p>
          )}

          {selectedState && (
            <div className="mt-6 pt-6 border-t border-gray-100 animate-fade-in">
              <div className="flex items-center justify-between mb-4 bg-green-50 p-3.5 rounded-xl border border-green-100">
                <h3 className="text-base md:text-xl font-bold text-gray-900 flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-green-600 text-white text-xs font-extrabold">
                    {selectedState.uf}
                  </span>
                  Rádios de <span className="text-green-700">{selectedState.name}</span>
                </h3>
                <button
                  onClick={() => {
                    setSelectedState(null);
                    setStateStations([]);
                  }}
                  className="flex items-center gap-1 text-xs md:text-sm font-semibold text-gray-600 hover:text-red-500 bg-white px-3 py-1 rounded-lg border border-gray-200 shadow-sm transition"
                >
                  <X size={15} /> Fechar
                </button>
              </div>

              {renderInteractiveCardsGrid(
                stateStations,
                loadingState,
                `Nenhuma rádio encontrada no estado de ${selectedState.name} no momento.`,
                8
              )}
            </div>
          )}
        </div>
      </section>

      {/* SEÇÃO 4: RÁDIOS DO BRASIL */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-green-100 text-green-600">
              <Globe className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                Rádios do Brasil
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-wider">
                  Nacional
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Clique em qualquer emissora brasileira para ouvir ao vivo agora
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/countries/Brazil')}
            className="text-xs md:text-sm font-semibold text-green-600 hover:text-green-800 transition"
          >
            Ver todas
          </button>
        </div>

        {renderInteractiveCardsGrid(
          brazilStations,
          loadingBrazil,
          'Nenhuma estação brasileira disponível no momento.',
          SECTION_DISPLAY_COUNT,
          `transition-opacity duration-300 ${isRefreshingBrazil ? 'opacity-40' : 'opacity-100'}`
        )}
      </section>

      {/* SEÇÃO 5: MAIS OUVIDAS */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-yellow-100 text-yellow-600">
              <TrendingUp className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                Mais Ouvidas
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700 border border-yellow-200 uppercase tracking-wider">
                  Top Rádios
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                As emissoras mais sintonizadas pelos ouvintes — clique para tocar ou avalie
              </p>
            </div>
          </div>
          <button
            onClick={() => navigate('/browse')}
            className="text-xs md:text-sm font-semibold text-yellow-600 hover:text-yellow-800 transition"
          >
            Ver todas
          </button>
        </div>

        {renderSquareTilesGrid(
          popularStations,
          loadingPopular,
          'Carregando estações populares...',
          SECTION_DISPLAY_COUNT,
          `transition-opacity duration-300 ${isRefreshingPopular ? 'opacity-40' : 'opacity-100'}`
        )}
      </section>

      {/* SEÇÃO 6: EM DESTAQUE */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-12">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-2.5">
            <div className="relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-xl bg-red-100 text-red-500">
              <Star className="w-5 h-5 md:w-6 md:h-6" />
            </div>
            <div>
              <h2 className="text-xl md:text-3xl font-bold text-gray-900 flex items-center gap-2">
                Em Destaque
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-600 border border-red-200 uppercase tracking-wider">
                  Seleção
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Estações selecionadas em destaque com player integrado e capa Deezer
              </p>
            </div>
          </div>
        </div>

        {renderInteractiveCardsGrid(
          featuredStations,
          loadingPopular,
          'Nenhuma estação em destaque agora.',
          SECTION_DISPLAY_COUNT,
          `transition-opacity duration-300 ${isRefreshingFeatured ? 'opacity-40' : 'opacity-100'}`
        )}
      </section>

      {/* ESTAÇÕES RECENTES */}
      {recentlyPlayed.length > 0 && (
        <section className="mb-10">
          <div className="flex items-center justify-between mb-4 md:mb-6 px-4">
            <h2 className="text-xl md:text-3xl font-bold text-gray-900">Ouvidas Recentemente</h2>
            <button
              onClick={() => navigate('/history')}
              className="text-xs md:text-sm font-semibold text-yellow-600 hover:text-yellow-800 transition"
            >
              Ver todas
            </button>
          </div>
          <StationList
            stations={recentlyPlayed.slice(0, 9)}
            emptyMessage="Nenhuma estação recente."
          />
        </section>
      )}

      {/* BARRA DE RECOMENDAÇÃO DE 30s */}
      {isPlayingRecommendation && recommendedTrack && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-gradient-to-r from-green-950 via-gray-950 to-green-950 backdrop-blur-md text-white border-t-2 border-green-400 shadow-2xl">
          <div className="w-full h-1 bg-gray-800">
            <div
              className="h-full bg-green-400 transition-all duration-300"
              style={{
                width: `${Math.min(
                  100,
                  (recElapsed / RECOMMENDATION_DURATION_SECONDS) * 100
                )}%`,
              }}
            />
          </div>

          <div className="max-w-[1515px] mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <img
                src={recommendedTrack.coverUrl || RADIOJOBS_BRAND_LOGO}
                alt={`${recommendedTrack.artist} - ${recommendedTrack.title}`}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = RADIOJOBS_BRAND_LOGO;
                }}
                className="w-12 h-12 rounded-xl object-cover border border-green-400/60 flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-500 text-gray-950">
                    <Music className="w-3 h-3" />
                    Nós indicamos a você • {recRemaining}s
                  </span>
                  {pendingStation && (
                    <span className="text-xs text-gray-300 truncate">
                      Depois: comercial e{' '}
                      <strong className="text-white">{pendingStation.name.trim()}</strong>
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                  {recommendedTrack.title}{' '}
                  <span className="text-green-300 font-medium">
                    — {recommendedTrack.artist}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocalMuted(!localMuted)}
                  className="text-gray-300 hover:text-white transition"
                  aria-label="Mutar ou desmutar"
                >
                  {localMuted || localVolume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={localMuted ? 0 : localVolume}
                  onChange={(e) => {
                    setLocalMuted(false);
                    setLocalVolume(parseFloat(e.target.value));
                  }}
                  className="w-20 accent-green-400 cursor-pointer"
                />
              </div>

              <button
                type="button"
                disabled={!canSkipRec}
                onClick={() => finishRecommendationAndStartAd()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition shadow-lg ${
                  canSkipRec
                    ? 'bg-yellow-400 hover:bg-yellow-300 text-gray-950 cursor-pointer active:scale-95'
                    : 'bg-gray-800 text-gray-400 cursor-not-allowed border border-gray-700'
                }`}
              >
                {canSkipRec ? (
                  <>
                    <span>Ir para o anúncio</span>
                    <SkipForward className="w-4 h-4" />
                  </>
                ) : (
                  <span>Pular em {secondsUntilSkipRec}s</span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (recTimerRef.current) window.clearInterval(recTimerRef.current);
                  stopSpeaking();
                  if (previewAudioRef.current) previewAudioRef.current.pause();
                  setPlayingPreviewId(null);
                  setIsPlayingRecommendation(false);
                  setRecommendedTrack(null);
                  setPendingStation(null);
                }}
                className="p-2 text-gray-400 hover:text-white transition"
                aria-label="Fechar recomendação"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BARRA DO COMERCIAL PRÉ-ROLL */}
      {!isPlayingRecommendation && isPlayingAd && currentAd && (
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
                src={currentAd.bannerUrl || RADIOJOBS_BRAND_LOGO}
                alt={currentAd.sponsor}
                className="w-12 h-12 rounded-xl object-cover border border-yellow-400/60 flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-yellow-400 text-gray-950">
                    <Megaphone className="w-3 h-3" />
                    Anúncio • {adRemaining}s
                  </span>
                  {pendingStation && (
                    <span className="text-xs text-gray-300 truncate">
                      A seguir: <strong className="text-white">{pendingStation.name.trim()}</strong>
                    </span>
                  )}
                </div>
                <p className="text-sm sm:text-base font-bold text-white truncate mt-0.5">
                  {currentAd.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocalMuted(!localMuted)}
                  className="text-gray-300 hover:text-white transition"
                  aria-label="Mutar ou desmutar"
                >
                  {localMuted || localVolume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={localMuted ? 0 : localVolume}
                  onChange={(e) => {
                    setLocalMuted(false);
                    setLocalVolume(parseFloat(e.target.value));
                  }}
                  className="w-20 accent-yellow-400 cursor-pointer"
                />
              </div>

              <button
                type="button"
                disabled={!canSkipAd}
                onClick={() => finishAdAndPlayStation()}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition shadow-lg ${
                  canSkipAd
                    ? 'bg-green-600 hover:bg-green-500 text-white cursor-pointer active:scale-95'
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
                className="p-2 text-gray-400 hover:text-white transition"
                aria-label="Fechar anúncio"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MINI PLAYER FIXO DA RÁDIO */}
      {!isPlayingRecommendation && !isPlayingAd && localActiveStation && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-gray-900/95 backdrop-blur-md text-white border-t border-gray-800 shadow-2xl">
          <div className="max-w-[1515px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={
                  deezerTracksMap[
                    localActiveStation.stationuuid || localActiveStation.name.trim().toLowerCase()
                  ]?.coverUrl ||
                  localActiveStation.favicon ||
                  RADIOJOBS_BRAND_LOGO
                }
                alt={localActiveStation.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src =
                    localActiveStation.favicon || RADIOJOBS_BRAND_LOGO;
                }}
                className="w-12 h-12 rounded-xl object-cover border border-gray-700 flex-shrink-0 shadow-sm"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-600/20 text-green-400 border border-green-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
                    Ao vivo
                  </span>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30">
                    <Users className="w-3 h-3 text-red-400" />
                    <span>{activeListenersCount} ouvintes</span>
                  </span>

                  <span className="inline-flex items-center gap-1 text-xs text-gray-300 truncate">
                    <MapPin className="w-3 h-3 text-yellow-400 flex-shrink-0" />
                    <span className="truncate">{formatStationLocation(localActiveStation)}</span>
                  </span>
                </div>
                <p className="text-sm sm:text-base font-bold truncate text-white">
                  {localActiveStation.name.trim()}
                </p>
                {deezerTracksMap[
                  localActiveStation.stationuuid || localActiveStation.name.trim().toLowerCase()
                ] && (
                  <p className="text-[11px] font-semibold text-yellow-300 truncate">
                    ♪{' '}
                    {
                      deezerTracksMap[
                        localActiveStation.stationuuid || localActiveStation.name.trim().toLowerCase()
                      ].artist
                    }{' '}
                    —{' '}
                    {
                      deezerTracksMap[
                        localActiveStation.stationuuid || localActiveStation.name.trim().toLowerCase()
                      ].title
                    }
                  </p>
                )}
                {normalizeHomepageUrl(localActiveStation.homepage) && (
                  <a
                    href={normalizeHomepageUrl(localActiveStation.homepage)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 hover:underline mt-0.5"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>{formatDisplayDomain(localActiveStation.homepage)}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="hidden lg:flex items-center gap-1.5 pr-3 border-r border-gray-700">
                <button
                  type="button"
                  onClick={(e) => handleShareStation('whatsapp', localActiveStation, e)}
                  className="w-7 h-7 rounded-full bg-[#25D366] text-white flex items-center justify-center hover:opacity-90"
                  title="Compartilhar no WhatsApp"
                >
                  {SocialIcons.whatsapp}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('facebook', localActiveStation, e)}
                  className="w-7 h-7 rounded-full bg-[#1877F2] text-white flex items-center justify-center hover:opacity-90"
                  title="Compartilhar no Facebook"
                >
                  {SocialIcons.facebook}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('x', localActiveStation, e)}
                  className="w-7 h-7 rounded-full bg-black border border-gray-600 text-white flex items-center justify-center hover:opacity-90"
                  title="Compartilhar no X"
                >
                  {SocialIcons.x}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('linkedin', localActiveStation, e)}
                  className="w-7 h-7 rounded-full bg-[#0A66C2] text-white flex items-center justify-center hover:opacity-90"
                  title="Compartilhar no LinkedIn"
                >
                  {SocialIcons.linkedin}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('instagram', localActiveStation, e)}
                  className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white flex items-center justify-center hover:opacity-90"
                  title="Compartilhar no Instagram"
                >
                  {SocialIcons.instagram}
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-1.5 pr-3 border-r border-gray-700">
                {(() => {
                  const reaction = getStationReaction(localActiveStation.stationuuid);
                  const isLiked = reaction.userReaction === 'like';
                  const isDisliked = reaction.userReaction === 'dislike';
                  return (
                    <>
                      <button
                        type="button"
                        onClick={(e) => handleToggleReaction(localActiveStation.stationuuid, 'like', e)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition ${
                          isLiked
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                        <span>{formatReactionCount(reaction.likes)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleToggleReaction(localActiveStation.stationuuid, 'dislike', e)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition ${
                          isDisliked
                            ? 'bg-red-600 text-white'
                            : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
                        }`}
                      >
                        <ThumbsDown className={`w-3.5 h-3.5 ${isDisliked ? 'fill-current' : ''}`} />
                        <span>{formatReactionCount(reaction.dislikes)}</span>
                      </button>
                    </>
                  );
                })()}
              </div>

              <div className="hidden md:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLocalMuted(!localMuted)}
                  className="text-gray-300 hover:text-white transition"
                  aria-label="Mutar ou desmutar"
                >
                  {localMuted || localVolume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={localMuted ? 0 : localVolume}
                  onChange={(e) => {
                    setLocalMuted(false);
                    setLocalVolume(parseFloat(e.target.value));
                  }}
                  className="w-20 accent-green-500 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => playWithLocalPlayer(localActiveStation)}
                className="w-11 h-11 rounded-full bg-green-600 hover:bg-green-500 text-white flex items-center justify-center shadow-lg transition active:scale-95"
                aria-label={localIsPlaying ? 'Pausar' : 'Tocar'}
              >
                {localIsBuffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : localIsPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  setLocalIsPlaying(false);
                  setLocalActiveStation(null);
                }}
                className="p-2 text-gray-400 hover:text-white transition"
                aria-label="Fechar player"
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

export default HomePage;