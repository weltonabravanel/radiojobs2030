import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  Globe,
  ChevronRight,
  MapPin,
  Users,
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  Radio,
  Music,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  Check,
} from 'lucide-react';
import { fetchCountries, fetchStations } from '../services/api';
import { useRadio } from '../contexts/RadioContext';

interface CountryData {
  name: string;
  stationcount: number;
}

interface Station {
  stationuuid?: string;
  name: string;
  url_resolved?: string;
  url?: string;
  country?: string;
  state?: string;
  city?: string;
  homepage?: string;
  tags?: string;
  codec?: string;
  bitrate?: number;
  favicon?: string;
}

interface StationReactionData {
  likes: number;
  dislikes: number;
  userReaction: 'like' | 'dislike' | null;
}

type SocialPlatform = 'whatsapp' | 'facebook' | 'x' | 'linkedin' | 'instagram';

const SITE_SHARE_URL = 'https://www.radiojobs.com.br';
const RADIOJOBS_BRAND_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const FALLBACK_RADIO_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const MIN_LIVE_LISTENERS = 10;
const MAX_LIVE_LISTENERS = 2879;

const generateRandomLiveListeners = (): number => {
  return (
    Math.floor(Math.random() * (MAX_LIVE_LISTENERS - MIN_LIVE_LISTENERS + 1)) +
    MIN_LIVE_LISTENERS
  );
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

const formatStationLocation = (station?: Station | null, fallbackCountry?: string): string => {
  if (!station) return fallbackCountry || 'Brasil';
  const city = station.city?.trim();
  const state = station.state?.trim();
  const country = station.country?.trim() || fallbackCountry;

  if (city && state && city.toLowerCase() !== state.toLowerCase()) {
    return `${city} - ${state}`;
  }
  if (city) return city;
  if (state) return state;
  if (country) return country;
  return 'Internacional';
};

const generateInitialStationReactions = (stationKey: string): StationReactionData => {
  let hash = 0;
  for (let i = 0; i < stationKey.length; i++) {
    hash = (hash * 31 + stationKey.charCodeAt(i)) >>> 0;
  }
  const likes = 140 + (hash % 4850);
  const dislikes = 2 + ((hash >> 4) % 48);
  return { likes, dislikes, userReaction: null };
};

const formatReactionCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return String(count);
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

const CountriesPage: React.FC = () => {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);

  // Estados do player integrado (mesmo estilo da HomePage)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [localActiveStation, setLocalActiveStation] = useState<Station | null>(null);
  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsBuffering, setLocalIsBuffering] = useState(false);
  const [localVolume, setLocalVolume] = useState(0.85);
  const [localMuted, setLocalMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Ouvintes e reações (curtir / descurtir)
  const [stationListenersMap, setStationListenersMap] = useState<Record<string, number>>({});
  const [stationReactions, setStationReactions] = useState<Record<string, StationReactionData>>(() => {
    try {
      const saved = localStorage.getItem('radiojobs_station_reactions_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const { setStations, stations, isLoading: stationsLoading } = useRadio();

  useEffect(() => {
    document.title = selectedCountry
      ? `${selectedCountry} - Rádios por País - Rádio Jobs`
      : 'Rádios por País - Rádio Jobs';
  }, [selectedCountry]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = localMuted ? 0 : localVolume;
    }
  }, [localVolume, localMuted]);

  useEffect(() => {
    const loadCountries = async () => {
      setLoading(true);
      try {
        const data = await fetchCountries();
        const filtered = data
          .filter((country: CountryData) => country.name && country.stationcount > 5)
          .sort((a: CountryData, b: CountryData) => b.stationcount - a.stationcount);
        setCountries(filtered);
        setError(null);
      } catch (err) {
        setError('Erro ao carregar países');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadCountries();
  }, []);

  const getStationKey = (station: Station) =>
    station.stationuuid || `${station.name}-${station.country || ''}`;

  const getStationListenersCount = useCallback(
    (key: string): number => {
      if (stationListenersMap[key] !== undefined) {
        return stationListenersMap[key];
      }
      const generated = generateRandomLiveListeners();
      setStationListenersMap((prev) => {
        if (prev[key] !== undefined) return prev;
        return { ...prev, [key]: generated };
      });
      return generated;
    },
    [stationListenersMap]
  );

  const getStationReaction = useCallback(
    (key: string): StationReactionData => {
      return stationReactions[key] || generateInitialStationReactions(key);
    },
    [stationReactions]
  );

  const handleToggleReaction = useCallback(
    (stationKey: string, type: 'like' | 'dislike', e: React.MouseEvent) => {
      e.stopPropagation();
      setStationReactions((prev) => {
        const current = prev[stationKey] || generateInitialStationReactions(stationKey);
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

        const updated = { ...prev, [stationKey]: { likes, dislikes, userReaction } };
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

  const handleShareStation = useCallback(
    async (platform: SocialPlatform, station: Station, e?: React.MouseEvent) => {
      if (e) e.stopPropagation();
      const stationName = station.name?.trim() || 'Rádio Jobs';
      const stationLogo =
        station.favicon && station.favicon.startsWith('http')
          ? station.favicon
          : RADIOJOBS_BRAND_LOGO;

      const shareUrl = `${SITE_SHARE_URL}/?radio=${encodeURIComponent(
        stationName
      )}&logo=${encodeURIComponent(stationLogo)}&brandLogo=${encodeURIComponent(
        RADIOJOBS_BRAND_LOGO
      )}`;
      const locationLabel = formatStationLocation(station, selectedCountry || undefined);
      const shareText = `📻 Estou ouvindo ${stationName} (${locationLabel}) ao vivo na Rádio Jobs! Acesse e ouça grátis:`;

      const encodedUrl = encodeURIComponent(shareUrl);
      const encodedFullMessage = encodeURIComponent(`${shareText} ${shareUrl}`);
      const encodedShortText = encodeURIComponent(shareText);

      if (platform === 'whatsapp') {
        window.open(`https://api.whatsapp.com/send?text=${encodedFullMessage}`, '_blank', 'noopener,noreferrer');
      } else if (platform === 'facebook') {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShortText}`,
          '_blank',
          'noopener,noreferrer,width=640,height=560'
        );
      } else if (platform === 'x') {
        window.open(
          `https://twitter.com/intent/tweet?text=${encodedShortText}&url=${encodedUrl}`,
          '_blank',
          'noopener,noreferrer,width=640,height=480'
        );
      } else if (platform === 'linkedin') {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
          '_blank',
          'noopener,noreferrer,width=640,height=560'
        );
      } else if (platform === 'instagram') {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
          }
        } catch {
          // Ignora se o navegador bloquear a área de transferência
        }
        setShareFeedback(`Link da rádio "${stationName}" copiado! Cole no seu Instagram.`);
        setTimeout(() => setShareFeedback(null), 4500);
        window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
      }
    },
    [selectedCountry]
  );

  const playWithLocalPlayer = async (station: Station) => {
    const streamUrl = station.url_resolved || station.url;
    if (!streamUrl || !audioRef.current) {
      setAudioError('Esta emissora não possui um link de stream disponível.');
      return;
    }

    setAudioError(null);
    const stationKey = getStationKey(station);
    const activeKey = localActiveStation ? getStationKey(localActiveStation) : null;

    if (activeKey === stationKey) {
      if (localIsPlaying) {
        audioRef.current.pause();
        setLocalIsPlaying(false);
      } else {
        try {
          setLocalIsBuffering(true);
          await audioRef.current.play();
          setLocalIsPlaying(true);
        } catch {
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
      audioRef.current.volume = localMuted ? 0 : localVolume;
      audioRef.current.load();
      await audioRef.current.play();
      setLocalIsPlaying(true);
    } catch {
      setLocalIsPlaying(false);
      setAudioError('Stream indisponível ou bloqueado pelo navegador. Tente outra rádio.');
    } finally {
      setLocalIsBuffering(false);
    }
  };

  const handleCountrySelect = async (country: string) => {
    setSelectedCountry(country);
    setAudioError(null);
    try {
      const data = await fetchStations({ country });
      setStations(data);
    } catch (err) {
      console.error('Erro ao carregar estações do país:', err);
    }
  };

  const formatStationSubtitle = (station: Station) => {
    if (station.tags && station.tags.trim().length > 0) {
      return station.tags
        .split(',')
        .slice(0, 3)
        .map((t) => t.trim())
        .filter(Boolean)
        .join(' • ');
    }
    const parts = [station.codec || 'STREAM'];
    if (station.bitrate) parts.push(`${station.bitrate} kbps`);
    return parts.join(' • ');
  };

  const renderLikeDislikeButtons = (station: Station) => {
    const key = getStationKey(station);
    const reaction = getStationReaction(key);
    const isLiked = reaction.userReaction === 'like';
    const isDisliked = reaction.userReaction === 'dislike';

    return (
      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={(e) => handleToggleReaction(key, 'like', e)}
          aria-label={`Curtir ${station.name}`}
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
          onClick={(e) => handleToggleReaction(key, 'dislike', e)}
          aria-label={`Descurtir ${station.name}`}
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

  const renderShareButtonsBar = (station: Station) => (
    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={(e) => handleShareStation('whatsapp', station, e)}
        title="Compartilhar no WhatsApp"
        className="w-6 h-6 rounded-full bg-[#25D366]/15 text-[#16a34a] hover:bg-[#25D366] hover:text-white flex items-center justify-center transition-colors"
      >
        {SocialIcons.whatsapp}
      </button>
      <button
        type="button"
        onClick={(e) => handleShareStation('facebook', station, e)}
        title="Compartilhar no Facebook"
        className="w-6 h-6 rounded-full bg-[#1877F2]/15 text-[#1877F2] hover:bg-[#1877F2] hover:text-white flex items-center justify-center transition-colors"
      >
        {SocialIcons.facebook}
      </button>
      <button
        type="button"
        onClick={(e) => handleShareStation('x', station, e)}
        title="Compartilhar no X"
        className="w-6 h-6 rounded-full bg-gray-900/10 text-gray-900 hover:bg-black hover:text-white flex items-center justify-center transition-colors"
      >
        {SocialIcons.x}
      </button>
      <button
        type="button"
        onClick={(e) => handleShareStation('linkedin', station, e)}
        title="Compartilhar no LinkedIn"
        className="w-6 h-6 rounded-full bg-[#0A66C2]/15 text-[#0A66C2] hover:bg-[#0A66C2] hover:text-white flex items-center justify-center transition-colors"
      >
        {SocialIcons.linkedin}
      </button>
      <button
        type="button"
        onClick={(e) => handleShareStation('instagram', station, e)}
        title="Compartilhar no Instagram"
        className="w-6 h-6 rounded-full bg-pink-500/15 text-pink-600 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 hover:text-white flex items-center justify-center transition-colors"
      >
        {SocialIcons.instagram}
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="glass-card p-12 text-center animate-slide-up">
        <div className="flex flex-col items-center justify-center">
          <div className="relative mb-6">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500/30 border-t-blue-500" />
            <Globe className="absolute inset-0 m-auto h-8 w-8 text-blue-500 animate-pulse" />
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Carregando países...</h3>
          <p className="text-gray-600">Preparando a lista de países disponíveis</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-8 border-l-4 border-red-500 animate-slide-up">
        <div className="flex items-start">
          <div className="bg-red-100 p-3 rounded-2xl mr-4">
            <Globe size={24} className="text-red-500" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-red-800 mb-2">Erro ao carregar países</h3>
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  const activeHomepageUrl = normalizeHomepageUrl(localActiveStation?.homepage);
  const activeListenersCount = localActiveStation
    ? getStationListenersCount(getStationKey(localActiveStation)).toLocaleString('pt-BR')
    : '0';

  const fixedPlayerElement = (
    <>
      {shareFeedback && (
        <div className="fixed top-4 right-4 z-50 max-w-md bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-green-500/40 flex items-center gap-3">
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

      {localActiveStation && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-gray-900/95 backdrop-blur-md text-white border-t border-gray-800 shadow-2xl">
          <div className="max-w-[1515px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={localActiveStation.favicon || RADIOJOBS_BRAND_LOGO}
                alt={localActiveStation.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = RADIOJOBS_BRAND_LOGO;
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
                    {formatStationLocation(localActiveStation, selectedCountry || undefined)}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  <h4 className="text-sm md:text-base font-bold truncate text-white">
                    {localActiveStation.name.trim()}
                  </h4>
                  {activeHomepageUrl && (
                    <a
                      href={activeHomepageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-300 hover:text-yellow-200 hover:underline"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>{formatDisplayDomain(activeHomepageUrl)}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {renderLikeDislikeButtons(localActiveStation)}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={(e) => handleShareStation('whatsapp', localActiveStation, e)}
                  title="Compartilhar no WhatsApp"
                  className="w-8 h-8 rounded-full bg-[#25D366] text-white hover:opacity-90 flex items-center justify-center transition"
                >
                  {SocialIcons.whatsapp}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('facebook', localActiveStation, e)}
                  title="Compartilhar no Facebook"
                  className="w-8 h-8 rounded-full bg-[#1877F2] text-white hover:opacity-90 flex items-center justify-center transition"
                >
                  {SocialIcons.facebook}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('x', localActiveStation, e)}
                  title="Compartilhar no X"
                  className="w-8 h-8 rounded-full bg-black border border-gray-700 text-white hover:opacity-85 flex items-center justify-center transition"
                >
                  {SocialIcons.x}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('linkedin', localActiveStation, e)}
                  title="Compartilhar no LinkedIn"
                  className="w-8 h-8 rounded-full bg-[#0A66C2] text-white hover:opacity-90 flex items-center justify-center transition"
                >
                  {SocialIcons.linkedin}
                </button>
                <button
                  type="button"
                  onClick={(e) => handleShareStation('instagram', localActiveStation, e)}
                  title="Compartilhar no Instagram"
                  className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 text-white hover:opacity-90 flex items-center justify-center transition"
                >
                  {SocialIcons.instagram}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3 md:gap-5">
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
                  className="w-20 accent-green-500 cursor-pointer"
                />
              </div>

              <button
                type="button"
                onClick={() => playWithLocalPlayer(localActiveStation)}
                className="w-11 h-11 rounded-full bg-green-600 hover:bg-green-500 text-white flex items-center justify-center shadow-lg transition active:scale-95"
                aria-label={localIsPlaying ? 'Pausar rádio' : 'Tocar rádio'}
              >
                {localIsBuffering ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : localIsPlaying ? (
                  <Pause className="w-5 h-5 fill-white" />
                ) : (
                  <Play className="w-5 h-5 fill-white ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (audioRef.current) audioRef.current.pause();
                  setLocalActiveStation(null);
                  setLocalIsPlaying(false);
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
    </>
  );

  if (selectedCountry) {
    const stationList = (stations as Station[]) || [];

    return (
      <div className="space-y-8 animate-slide-up pb-28">
        <div className="glass-card p-6 md:p-8">
          <div className="flex items-center flex-wrap gap-4">
            <button
              onClick={() => setSelectedCountry(null)}
              className="p-3 rounded-2xl hover:bg-gray-100 transition-colors duration-300 text-gray-600 hover:text-gray-800 font-semibold"
            >
              ← Voltar
            </button>
            <div className="bg-gradient-to-r from-green-600 to-emerald-700 p-4 rounded-2xl">
              <MapPin size={30} className="text-white" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-gray-800">{selectedCountry}</h1>
              <p className="text-sm md:text-lg text-gray-600 mt-1">
                Clique em qualquer rádio para ouvir ao vivo no player Rádio Jobs
              </p>
            </div>
          </div>
        </div>

        {audioError && (
          <div className="px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs md:text-sm flex items-center justify-between">
            <span>{audioError}</span>
            <button onClick={() => setAudioError(null)} className="text-amber-700 hover:text-amber-950 ml-3">
              <X size={16} />
            </button>
          </div>
        )}

        {stationsLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl p-3.5 border border-gray-100 shadow-sm flex items-center gap-3 animate-pulse"
              >
                <div className="w-14 h-14 rounded-xl bg-gray-200 flex-shrink-0" />
                <div className="w-full flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/2" />
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : stationList.length === 0 ? (
          <div className="glass-card p-10 text-center text-gray-600">
            Nenhuma estação encontrada para {selectedCountry}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
            {stationList.map((station, idx) => {
              const stationKey = getStationKey(station);
              const isSelected = localActiveStation
                ? getStationKey(localActiveStation) === stationKey
                : false;
              const isStationPlaying = isSelected && localIsPlaying;
              const isStationBuffering = isSelected && localIsBuffering;
              const homepageUrl = normalizeHomepageUrl(station.homepage);
              const locationLabel = formatStationLocation(station, selectedCountry);
              const listenersCount = getStationListenersCount(stationKey).toLocaleString('pt-BR');
              const cardImageSrc = station.favicon || FALLBACK_RADIO_LOGO;

              return (
                <div
                  key={station.stationuuid || `${station.name}-${idx}`}
                  onClick={() => playWithLocalPlayer(station)}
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
                        alt={station.name}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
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

                        <p className="text-[11px] sm:text-xs text-gray-600 font-medium truncate flex items-center gap-1 mt-0.5">
                          <Music className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                          <span className="truncate">{formatStationSubtitle(station)}</span>
                        </p>

                        {homepageUrl && (
                          <a
                            href={homepageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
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
                        onClick={(e) => {
                          e.stopPropagation();
                          playWithLocalPlayer(station);
                        }}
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
                    {renderLikeDislikeButtons(station)}
                    {renderShareButtonsBar(station)}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {fixedPlayerElement}
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-slide-up pb-28">
      <div className="glass-card p-8 text-center">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-4 rounded-2xl mr-4">
              <Globe size={32} className="text-white" />
            </div>
            <h1 className="text-4xl font-black text-gray-800">Rádios por País</h1>
          </div>
          <p className="text-xl text-gray-600 leading-relaxed">
            Explore estações de rádio de todo o mundo e ouça cada emissora no player Rádio Jobs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-6 rounded-2xl">
              <div className="text-3xl font-bold text-blue-600 mb-2">{countries.length}</div>
              <div className="text-gray-600 font-medium">Países Disponíveis</div>
            </div>
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {countries.reduce((sum, country) => sum + country.stationcount, 0).toLocaleString()}
              </div>
              <div className="text-gray-600 font-medium">Total de Estações</div>
            </div>
          </div>
        </div>
      </div>

      <div className="glass-card overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center">
            <Users className="mr-3 text-blue-500" />
            Países Mais Populares
          </h2>
          <p className="text-gray-600 mt-2">Clique em um país para ver suas estações</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
          {countries.slice(0, 30).map((country, index) => (
            <button
              key={country.name}
              onClick={() => handleCountrySelect(country.name)}
              className="flex items-center justify-between p-6 hover:bg-gradient-to-r hover:from-blue-50 hover:to-purple-50 transition-all duration-300 text-left group hover:scale-[1.02] transform"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="flex items-center">
                <div className="bg-gradient-to-r from-blue-500 to-purple-600 w-12 h-12 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform duration-300">
                  <span className="text-white font-bold text-lg">{country.name.charAt(0)}</span>
                </div>
                <div>
                  <span className="font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                    {country.name}
                  </span>
                  <p className="text-sm text-gray-500 flex items-center mt-1">
                    <Radio size={14} className="mr-1" />
                    {country.stationcount} estações
                  </p>
                </div>
              </div>
              <ChevronRight
                size={20}
                className="text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all duration-300"
              />
            </button>
          ))}
        </div>
      </div>

      {fixedPlayerElement}
    </div>
  );
};

export default CountriesPage;