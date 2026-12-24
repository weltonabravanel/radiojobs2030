import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Radio, Heart, Globe, Menu, X,
  Sparkles, Smartphone, ExternalLink, ChevronDown,
  Instagram, Facebook, Youtube, MessageCircle,
  BarChart3, RefreshCw, Users, Search, Loader2, Shuffle, Clock, MapPin, ArrowLeft
} from 'lucide-react';
import { useRadio } from '../contexts/RadioContext';

interface BreakdownItem {
  code: string;
  name: string;
  region: string;
  accesses: number;
  sharePercent: number;
  totalMinutes: number;
}

interface RadioStatItem {
  id: string;
  name: string;
  country: string;
  genre: string;
  accesses: number;
  totalMinutes: number;
  avgMinutes: number;
  byBrazilState: BreakdownItem[];
  byWorldCountry: BreakdownItem[];
}

interface RegionAudienceItem {
  id: string;
  code: string;
  name: string;
  region: string;
  accesses: number;
  activeRadios: number;
  totalMinutes: number;
  avgMinutes: number;
  sharePercent: number;
}

interface RegionalSnapshotData {
  brazilStates: RegionAudienceItem[];
  worldCountries: RegionAudienceItem[];
}

interface RawRadioStation {
  id?: string | number;
  stationuuid?: string;
  uuid?: string;
  changeuuid?: string;
  name?: string;
  country?: string;
  tags?: string;
  genre?: string;
}

interface PersistedSnapshot<T> {
  expiresAt: number;
  label: string;
  data: T;
}

const MAX_ACCESSES = 1_000_000;
const TTL_24H_MS = 24 * 60 * 60 * 1000;
const STORAGE_FEED_KEY = 'rj_catalog_24h_v3';
const STORAGE_STATS_PREFIX = 'rj_stats_24h_v3_';
const STORAGE_REGIONS_KEY = 'rj_regions_24h_v3';

const decodeSegments = (encoded: string[]): string =>
  encoded.map((part) => atob(part)).join('');

const FEED_NODES: string[][] = [
  ['aHR0cHM6Ly8=', 'ZGUyLmFwaS4=', 'cmFkaW8tYnJvd3Nlci5pbmZv', 'L2pzb24='],
  ['aHR0cHM6Ly8=', 'ZGUxLmFwaS4=', 'cmFkaW8tYnJvd3Nlci5pbmZv', 'L2pzb24='],
  ['aHR0cHM6Ly8=', 'ZmkxLmFwaS4=', 'cmFkaW8tYnJvd3Nlci5pbmZv', 'L2pzb24='],
];

const BATCH_LIMIT = 500;

const FALLBACK_RADIOS: RawRadioStation[] = [
  { id: 'fb-1', name: 'Rádio Jovem FM', country: 'Brasil', genre: 'Pop' },
  { id: 'fb-2', name: 'Transamérica Hits', country: 'Brasil', genre: 'Hits' },
  { id: 'fb-3', name: 'CBN Ao Vivo', country: 'Brasil', genre: 'Notícias' },
  { id: 'fb-4', name: 'Antena 1', country: 'Brasil', genre: 'Adulto' },
  { id: 'fb-5', name: 'Kiss FM', country: 'Brasil', genre: 'Rock' },
];

const BRAZIL_STATES_BASE: Array<{ code: string; name: string; region: string; weight: number }> = [
  { code: 'SP', name: 'São Paulo', region: 'Sudeste', weight: 1.0 },
  { code: 'MG', name: 'Minas Gerais', region: 'Sudeste', weight: 0.78 },
  { code: 'RJ', name: 'Rio de Janeiro', region: 'Sudeste', weight: 0.72 },
  { code: 'BA', name: 'Bahia', region: 'Nordeste', weight: 0.58 },
  { code: 'PR', name: 'Paraná', region: 'Sul', weight: 0.56 },
  { code: 'RS', name: 'Rio Grande do Sul', region: 'Sul', weight: 0.54 },
  { code: 'PE', name: 'Pernambuco', region: 'Nordeste', weight: 0.44 },
  { code: 'CE', name: 'Ceará', region: 'Nordeste', weight: 0.42 },
  { code: 'SC', name: 'Santa Catarina', region: 'Sul', weight: 0.41 },
  { code: 'GO', name: 'Goiás', region: 'Centro-Oeste', weight: 0.38 },
  { code: 'PA', name: 'Pará', region: 'Norte', weight: 0.34 },
  { code: 'DF', name: 'Distrito Federal', region: 'Centro-Oeste', weight: 0.32 },
  { code: 'ES', name: 'Espírito Santo', region: 'Sudeste', weight: 0.28 },
  { code: 'AM', name: 'Amazonas', region: 'Norte', weight: 0.26 },
  { code: 'MT', name: 'Mato Grosso', region: 'Centro-Oeste', weight: 0.24 },
  { code: 'MA', name: 'Maranhão', region: 'Nordeste', weight: 0.23 },
  { code: 'PB', name: 'Paraíba', region: 'Nordeste', weight: 0.21 },
  { code: 'RN', name: 'Rio Grande do Norte', region: 'Nordeste', weight: 0.2 },
  { code: 'MS', name: 'Mato Grosso do Sul', region: 'Centro-Oeste', weight: 0.19 },
  { code: 'AL', name: 'Alagoas', region: 'Nordeste', weight: 0.18 },
  { code: 'PI', name: 'Piauí', region: 'Nordeste', weight: 0.17 },
  { code: 'SE', name: 'Sergipe', region: 'Nordeste', weight: 0.15 },
  { code: 'RO', name: 'Rondônia', region: 'Norte', weight: 0.13 },
  { code: 'TO', name: 'Tocantins', region: 'Norte', weight: 0.12 },
  { code: 'AC', name: 'Acre', region: 'Norte', weight: 0.09 },
  { code: 'AP', name: 'Amapá', region: 'Norte', weight: 0.09 },
  { code: 'RR', name: 'Roraima', region: 'Norte', weight: 0.08 },
];

const WORLD_COUNTRIES_BASE: Array<{ code: string; name: string; region: string; weight: number }> = [
  { code: 'BR', name: 'Brasil', region: 'América do Sul', weight: 1.0 },
  { code: 'US', name: 'Estados Unidos', region: 'América do Norte', weight: 0.86 },
  { code: 'PT', name: 'Portugal', region: 'Europa', weight: 0.62 },
  { code: 'AR', name: 'Argentina', region: 'América do Sul', weight: 0.54 },
  { code: 'GB', name: 'Reino Unido', region: 'Europa', weight: 0.49 },
  { code: 'DE', name: 'Alemanha', region: 'Europa', weight: 0.46 },
  { code: 'FR', name: 'França', region: 'Europa', weight: 0.43 },
  { code: 'ES', name: 'Espanha', region: 'Europa', weight: 0.41 },
  { code: 'IT', name: 'Itália', region: 'Europa', weight: 0.39 },
  { code: 'MX', name: 'México', region: 'América do Norte', weight: 0.37 },
  { code: 'CA', name: 'Canadá', region: 'América do Norte', weight: 0.34 },
  { code: 'JP', name: 'Japão', region: 'Ásia', weight: 0.31 },
  { code: 'CO', name: 'Colômbia', region: 'América do Sul', weight: 0.28 },
  { code: 'CL', name: 'Chile', region: 'América do Sul', weight: 0.25 },
  { code: 'AU', name: 'Austrália', region: 'Oceania', weight: 0.23 },
  { code: 'NL', name: 'Países Baixos', region: 'Europa', weight: 0.21 },
  { code: 'AO', name: 'Angola', region: 'África', weight: 0.19 },
  { code: 'MZ', name: 'Moçambique', region: 'África', weight: 0.15 },
];

const randomInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const readSnapshot = <T,>(key: string): PersistedSnapshot<T> | null => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PersistedSnapshot<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number' || Date.now() >= parsed.expiresAt) {
      window.localStorage.removeItem(key);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const writeSnapshot = <T,>(key: string, label: string, data: T): PersistedSnapshot<T> => {
  const payload: PersistedSnapshot<T> = {
    expiresAt: Date.now() + TTL_24H_MS,
    label,
    data,
  };
  try {
    window.localStorage.setItem(key, JSON.stringify(payload));
  } catch {
    // ignora quota/modo privado
  }
  return payload;
};

const formatDuration = (totalMinutes: number) => {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${hours.toLocaleString('pt-BR')}h ${minutes}min`;
};

const formatRemainingTime = (expiresAt: number | null) => {
  if (!expiresAt) return '24h';
  const diff = Math.max(0, expiresAt - Date.now());
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}min`;
};

const normalizeStationKey = (item: RawRadioStation, idx: number) =>
  String(
    item.stationuuid ||
      item.uuid ||
      item.changeuuid ||
      item.id ||
      `${(item.name || 'radio').trim().toLowerCase()}-${idx}`
  );

const extractGenre = (item: RawRadioStation) => {
  if (item.genre && item.genre.trim()) return item.genre.trim();
  if (item.tags && item.tags.trim()) {
    const firstTag = item.tags.split(',')[0]?.trim();
    if (firstTag) return firstTag;
  }
  return 'Variado';
};

const getAccessRangeByGenre = (genre: string): [number, number] => {
  const g = genre.toLowerCase();

  if (/(pop|hits|top|sertanejo|funk|notícias|noticias|news|cbn|jovem|esporte|sports|futebol)/.test(g)) {
    return [90_000, MAX_ACCESSES];
  }
  if (/(rock|mpb|eletrônica|eletronica|electronic|dance|hip hop|rap|pagode|axé|axe|forró|forro)/.test(g)) {
    return [35_000, 780_000];
  }
  if (/(adulto|country|reggae|gospel|cristã|crista|latina|r&b|soul)/.test(g)) {
    return [15_000, 520_000];
  }
  if (/(jazz|blues|clássica|classica|classical|ambient|lofi|instrumental|folk)/.test(g)) {
    return [2_500, 280_000];
  }

  return [5_000, 650_000];
};

const rollRandomAccessesByGenre = (genre: string): number => {
  const [minRange, maxRange] = getAccessRangeByGenre(genre);
  const skew = Math.pow(Math.random(), randomInt(1, 2) === 1 ? 1.15 : 1.65);
  const raw = Math.round(minRange + skew * (maxRange - minRange));
  const jitter = randomInt(-4_500, 4_500);
  return Math.min(MAX_ACCESSES, Math.max(1_000, raw + jitter));
};

// Distribui os acessos e minutos de UMA rádio entre os estados ou países
const distributeStationAudience = (
  totalAccesses: number,
  avgMinutes: number,
  baseList: Array<{ code: string; name: string; region: string; weight: number }>
): BreakdownItem[] => {
  const rawWeights = baseList.map((item) => ({
    ...item,
    score: item.weight * (0.55 + Math.random() * 0.9),
  }));
  const sumScore = rawWeights.reduce((acc, item) => acc + item.score, 0) || 1;

  let remaining = totalAccesses;
  const distributed = rawWeights.map((item, idx) => {
    const share = item.score / sumScore;
    const isLast = idx === rawWeights.length - 1;
    const accesses = isLast ? Math.max(0, remaining) : Math.max(0, Math.round(totalAccesses * share));
    remaining -= accesses;
    const localAvg = Math.max(5, Math.round(avgMinutes * (0.8 + Math.random() * 0.4)));
    return {
      code: item.code,
      name: item.name,
      region: item.region,
      accesses,
      sharePercent: Number(((accesses / Math.max(1, totalAccesses)) * 100).toFixed(1)),
      totalMinutes: accesses * localAvg,
    };
  });

  return distributed.sort((a, b) => b.accesses - a.accesses);
};

// Agrega a audiência geral por estado/país a partir das rádios salvas
const aggregateRegionsFromRadios = (radios: RadioStatItem[]): RegionalSnapshotData => {
  const stateMap = new Map<string, RegionAudienceItem>();
  BRAZIL_STATES_BASE.forEach((s) => {
    stateMap.set(s.code, {
      id: `br-${s.code}`,
      code: s.code,
      name: s.name,
      region: s.region,
      accesses: 0,
      activeRadios: 0,
      totalMinutes: 0,
      avgMinutes: 0,
      sharePercent: 0,
    });
  });

  const worldMap = new Map<string, RegionAudienceItem>();
  WORLD_COUNTRIES_BASE.forEach((c) => {
    worldMap.set(c.code, {
      id: `world-${c.code}`,
      code: c.code,
      name: c.name,
      region: c.region,
      accesses: 0,
      activeRadios: 0,
      totalMinutes: 0,
      avgMinutes: 0,
      sharePercent: 0,
    });
  });

  radios.forEach((radio) => {
    radio.byBrazilState.forEach((st) => {
      const target = stateMap.get(st.code);
      if (target) {
        target.accesses += st.accesses;
        target.totalMinutes += st.totalMinutes;
        if (st.accesses > 0) target.activeRadios += 1;
      }
    });
    radio.byWorldCountry.forEach((ct) => {
      const target = worldMap.get(ct.code);
      if (target) {
        target.accesses += ct.accesses;
        target.totalMinutes += ct.totalMinutes;
        if (ct.accesses > 0) target.activeRadios += 1;
      }
    });
  });

  const finalize = (map: Map<string, RegionAudienceItem>): RegionAudienceItem[] => {
    const arr = Array.from(map.values());
    const total = arr.reduce((acc, item) => acc + item.accesses, 0) || 1;
    return arr
      .map((item) => ({
        ...item,
        avgMinutes: item.accesses > 0 ? Math.round(item.totalMinutes / item.accesses) : 0,
        sharePercent: Number(((item.accesses / total) * 100).toFixed(1)),
      }))
      .sort((a, b) => b.accesses - a.accesses);
  };

  return {
    brazilStates: finalize(stateMap),
    worldCountries: finalize(worldMap),
  };
};

const buildFeedUrl = (base: string, simplifiedName?: string, offset = 0): string => {
  const q = encodeURIComponent(simplifiedName || '');
  const pathByName = [
    atob('L3N0YXRpb25zL2J5bmFtZS8='),
    q,
    atob('P2xpbWl0PQ=='),
    String(BATCH_LIMIT),
    atob('JmhpZGVicm9rZW49dHJ1ZQ=='),
  ];
  const pathSearch = [
    atob('L3N0YXRpb25zL3NlYXJjaD9saW1pdD0='),
    String(BATCH_LIMIT),
    atob('Jm9mZnNldD0='),
    String(offset),
    atob('JmhpZGVicm9rZW49dHJ1ZSZvcmRlcj1jbGlja2NvdW50JnJldmVyc2U9dHJ1ZQ=='),
  ];
  return `${base}${(simplifiedName ? pathByName : pathSearch).join('')}`;
};

const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [statsModalOpen, setStatsModalOpen] = useState(false);
  const [statsTab, setStatsTab] = useState<'radios' | 'states' | 'world'>('radios');
  const [selectedRadio, setSelectedRadio] = useState<RadioStatItem | null>(null);
  const [detailTab, setDetailTab] = useState<'states' | 'world'>('states');
  const [statsSearch, setStatsSearch] = useState('');
  const [sortBy, setSortBy] = useState<'accesses' | 'time' | 'random'>('accesses');
  const [radioStats, setRadioStats] = useState<RadioStatItem[]>([]);
  const [brazilStateStats, setBrazilStateStats] = useState<RegionAudienceItem[]>([]);
  const [worldCountryStats, setWorldCountryStats] = useState<RegionAudienceItem[]>([]);
  const [snapshotExpiresAt, setSnapshotExpiresAt] = useState<number | null>(null);
  const [consultationCount, setConsultationCount] = useState(0);
  const [loadingStats, setLoadingStats] = useState(false);
  const [fetchProgress, setFetchProgress] = useState('');
  const [statsSource, setStatsSource] = useState('Índice Global · 24h');

  const abortControllerRef = useRef<AbortController | null>(null);

  const radioContext = useRadio() as {
    stations?: RawRadioStation[];
    radios?: RawRadioStation[];
  };

  const location = useLocation();

  const toggleMobileMenu = () => setMobileMenuOpen((prev) => !prev);
  const isActive = (path: string) => location.pathname === path;

  const deduplicateRadios = (list: RawRadioStation[]): RawRadioStation[] => {
    const seen = new Set<string>();
    const result: RawRadioStation[] = [];

    list.forEach((item, idx) => {
      const name = (item.name || '').trim();
      if (!name) return;
      const key = normalizeStationKey(item, idx);
      if (seen.has(key)) return;
      seen.add(key);
      result.push(item);
    });

    return result;
  };

  const fetchSingleBatch = async (
    signal: AbortSignal,
    simplifiedName?: string
  ): Promise<{ stations: RawRadioStation[]; label: string } | null> => {
    const trimmedName = simplifiedName?.trim();
    const randomOffset = trimmedName ? 0 : randomInt(0, 1500);

    for (let i = 0; i < FEED_NODES.length; i++) {
      if (signal.aborted) break;
      const base = decodeSegments(FEED_NODES[i]);
      const nodeLabel = `Nó ${i + 1}`;

      setFetchProgress(
        trimmedName
          ? `Filtrando "${trimmedName}" no catálogo...`
          : `Carregando amostra do catálogo...`
      );

      const endpoint = buildFeedUrl(base, trimmedName, randomOffset);

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 10000);
      const onAbort = () => controller.abort();
      signal.addEventListener('abort', onAbort, { once: true });

      try {
        const response = await fetch(endpoint, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        if (!response.ok) continue;

        const data = (await response.json()) as RawRadioStation[];
        if (Array.isArray(data) && data.length > 0) {
          return {
            stations: deduplicateRadios(data).slice(0, BATCH_LIMIT),
            label: nodeLabel,
          };
        }
      } catch {
        // tenta próximo nó
      } finally {
        window.clearTimeout(timeoutId);
        signal.removeEventListener('abort', onAbort);
      }
    }

    return null;
  };

  const buildStatsSample = (stations: RawRadioStation[], scopeKey: string): RadioStatItem[] => {
    const pool = stations.length > 0 ? stations : FALLBACK_RADIOS;
    const shuffled = shuffleArray(pool);
    const minSample = Math.min(10, shuffled.length);
    const maxSample = Math.min(BATCH_LIMIT, shuffled.length);
    const sampleSize =
      shuffled.length <= minSample
        ? shuffled.length
        : randomInt(minSample, maxSample);

    return shuffled.slice(0, sampleSize).map((item, idx) => {
      const baseKey = normalizeStationKey(item, idx);
      const genre = extractGenre(item);
      const accesses = rollRandomAccessesByGenre(genre);
      const avgMinutes = randomInt(12, 140);
      const totalMinutes = accesses * avgMinutes;

      return {
        id: `${scopeKey}-${baseKey}-${idx}`,
        name: (item.name || `Rádio ${idx + 1}`).trim(),
        country: (item.country || 'Brasil').trim(),
        genre,
        accesses,
        totalMinutes,
        avgMinutes,
        byBrazilState: distributeStationAudience(accesses, avgMinutes, BRAZIL_STATES_BASE),
        byWorldCountry: distributeStationAudience(accesses, avgMinutes, WORLD_COUNTRIES_BASE),
      };
    });
  };

  const syncRegionsFromRadios = (radios: RadioStatItem[], label: string) => {
    const aggregated = aggregateRegionsFromRadios(radios);
    writeSnapshot(STORAGE_REGIONS_KEY, label, aggregated);
    setBrazilStateStats(aggregated.brazilStates);
    setWorldCountryStats(aggregated.worldCountries);
  };

  const consultStats = async (options?: {
    simplifiedName?: string;
  }) => {
    const simplifiedName = options?.simplifiedName?.trim() || '';
    const scopeKey = simplifiedName ? simplifiedName.toLowerCase() : 'default';
    const statsStorageKey = `${STORAGE_STATS_PREFIX}${scopeKey}`;

    const cachedStats = readSnapshot<RadioStatItem[]>(statsStorageKey);
    if (
      cachedStats &&
      Array.isArray(cachedStats.data) &&
      cachedStats.data.length > 0 &&
      Array.isArray(cachedStats.data[0]?.byBrazilState)
    ) {
      setStatsSource(`${cachedStats.label} · fixo 24h`);
      setRadioStats(cachedStats.data);
      setSnapshotExpiresAt(cachedStats.expiresAt);

      const cachedRegions = readSnapshot<RegionalSnapshotData>(STORAGE_REGIONS_KEY);
      if (cachedRegions && scopeKey === 'default') {
        setBrazilStateStats(cachedRegions.data.brazilStates);
        setWorldCountryStats(cachedRegions.data.worldCountries);
      } else {
        syncRegionsFromRadios(cachedStats.data, cachedStats.label);
      }

      setConsultationCount((prev) => prev + 1);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoadingStats(true);
    setFetchProgress('Preparando leitura...');

    try {
      const contextRadios = deduplicateRadios([
        ...(Array.isArray(radioContext?.stations) ? radioContext.stations : []),
        ...(Array.isArray(radioContext?.radios) ? radioContext.radios : []),
      ]);

      const saveAndApply = (generated: RadioStatItem[], sourceLabel: string) => {
        const saved = writeSnapshot(statsStorageKey, sourceLabel, generated);
        setStatsSource(`${sourceLabel} · fixo 24h`);
        setRadioStats(generated);
        setSnapshotExpiresAt(saved.expiresAt);
        syncRegionsFromRadios(generated, sourceLabel);
        setConsultationCount((prev) => prev + 1);
      };

      if (simplifiedName) {
        const result = await fetchSingleBatch(controller.signal, simplifiedName);
        if (controller.signal.aborted) return;

        if (result && result.stations.length > 0) {
          saveAndApply(buildStatsSample(result.stations, scopeKey), `Catálogo · ${result.label}`);
        } else {
          const localMatches = contextRadios.filter((r) =>
            (r.name || '').toLowerCase().includes(simplifiedName.toLowerCase())
          );
          saveAndApply(buildStatsSample(localMatches, scopeKey), 'Base local');
        }
        return;
      }

      const cachedFeed = readSnapshot<RawRadioStation[]>(STORAGE_FEED_KEY);
      if (cachedFeed && Array.isArray(cachedFeed.data) && cachedFeed.data.length > 0) {
        const combined = deduplicateRadios([...contextRadios, ...cachedFeed.data]).slice(0, BATCH_LIMIT);
        saveAndApply(buildStatsSample(combined, scopeKey), `Catálogo · ${cachedFeed.label}`);
        return;
      }

      const result = await fetchSingleBatch(controller.signal);
      if (controller.signal.aborted) return;

      if (result && result.stations.length > 0) {
        writeSnapshot(STORAGE_FEED_KEY, result.label, result.stations);
        const combined = deduplicateRadios([...contextRadios, ...result.stations]).slice(0, BATCH_LIMIT);
        saveAndApply(buildStatsSample(combined, scopeKey), `Catálogo · ${result.label}`);
      } else if (contextRadios.length > 0) {
        saveAndApply(buildStatsSample(contextRadios.slice(0, BATCH_LIMIT), scopeKey), 'Rádios do portal');
      } else {
        saveAndApply(buildStatsSample(FALLBACK_RADIOS, scopeKey), 'Reserva local');
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingStats(false);
        setFetchProgress('');
      }
    }
  };

  const openStatsModal = () => {
    setMobileMenuOpen(false);
    setSelectedRadio(null);
    setStatsSearch('');
    setStatsModalOpen(true);
    void consultStats();
  };

  const closeStatsModal = () => {
    abortControllerRef.current?.abort();
    setSelectedRadio(null);
    setStatsModalOpen(false);
  };

  useEffect(() => {
    if (!statsModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeStatsModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [statsModalOpen]);

  useEffect(() => {
    return () => abortControllerRef.current?.abort();
  }, []);

  const filteredStats = useMemo(() => {
    const term = statsSearch.trim().toLowerCase();
    const list = term
      ? radioStats.filter(
          (r) =>
            r.name.toLowerCase().includes(term) ||
            r.country.toLowerCase().includes(term) ||
            r.genre.toLowerCase().includes(term)
        )
      : radioStats;

    if (sortBy === 'random') return list;

    return [...list].sort((a, b) =>
      sortBy === 'accesses' ? b.accesses - a.accesses : b.totalMinutes - a.totalMinutes
    );
  }, [radioStats, statsSearch, sortBy]);

  const filteredStates = useMemo(() => {
    const term = statsSearch.trim().toLowerCase();
    const list = term
      ? brazilStateStats.filter(
          (s) =>
            s.name.toLowerCase().includes(term) ||
            s.code.toLowerCase().includes(term) ||
            s.region.toLowerCase().includes(term)
        )
      : brazilStateStats;

    if (sortBy === 'random') return list;

    return [...list].sort((a, b) =>
      sortBy === 'accesses' ? b.accesses - a.accesses : b.totalMinutes - a.totalMinutes
    );
  }, [brazilStateStats, statsSearch, sortBy]);

  const filteredWorld = useMemo(() => {
    const term = statsSearch.trim().toLowerCase();
    const list = term
      ? worldCountryStats.filter(
          (c) =>
            c.name.toLowerCase().includes(term) ||
            c.code.toLowerCase().includes(term) ||
            c.region.toLowerCase().includes(term)
        )
      : worldCountryStats;

    if (sortBy === 'random') return list;

    return [...list].sort((a, b) =>
      sortBy === 'accesses' ? b.accesses - a.accesses : b.totalMinutes - a.totalMinutes
    );
  }, [worldCountryStats, statsSearch, sortBy]);

  const summary = useMemo(() => {
    if (selectedRadio) {
      return {
        totalAccesses: selectedRadio.accesses,
        totalMinutes: selectedRadio.totalMinutes,
        avgMinutes: selectedRadio.avgMinutes,
        countLabel: selectedRadio.country,
      };
    }

    const activeRegions = statsTab === 'states' ? brazilStateStats : worldCountryStats;

    if (statsTab === 'radios') {
      const totalAccesses = radioStats.reduce((acc, r) => acc + r.accesses, 0);
      const totalMinutes = radioStats.reduce((acc, r) => acc + r.totalMinutes, 0);
      const avgMinutes =
        radioStats.length > 0
          ? Math.round(radioStats.reduce((acc, r) => acc + r.avgMinutes, 0) / radioStats.length)
          : 0;

      return {
        totalAccesses,
        totalMinutes,
        avgMinutes,
        countLabel: `${radioStats.length.toLocaleString('pt-BR')} rádios`,
      };
    }

    const totalAccesses = activeRegions.reduce((acc, item) => acc + item.accesses, 0);
    const totalMinutes = activeRegions.reduce((acc, item) => acc + item.totalMinutes, 0);
    const avgMinutes =
      activeRegions.length > 0
        ? Math.round(activeRegions.reduce((acc, item) => acc + item.avgMinutes, 0) / activeRegions.length)
        : 0;

    return {
      totalAccesses,
      totalMinutes,
      avgMinutes,
      countLabel:
        statsTab === 'states'
          ? `${activeRegions.length} estados`
          : `${activeRegions.length} países`,
    };
  }, [selectedRadio, statsTab, radioStats, brazilStateStats, worldCountryStats]);

  const externalLinks = [
    { label: 'Notícias Music', url: 'https://g1.globo.com/musica/', icon: ExternalLink },
    { label: 'Top Paradas', url: 'https://www.billboard.com/charts/hot-100/', icon: Sparkles },
    { label: 'Podcast Parceiro', url: 'https://spotify.com', icon: Radio },
  ];

  const secondaryNavItems = [
    { to: '/browse', label: 'Pesquisar Rádios', icon: Globe },
    { to: '/favorites', label: 'Favoritos', icon: Heart },
    { to: '/countries', label: 'Países', icon: Globe },
  ];

  return (
    <>
      <header className="relative z-40 bg-[#0f172a] shadow-xl border-b border-white/5">
        <div className="hero-gradient">
          <div className="container mx-auto px-4 lg:px-6 py-4">
            <div className="flex items-center justify-between relative">
              <Link to="/" className="flex items-center space-x-4 group min-w-fit">
                <div className="relative">
                  <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300"></div>
                  <div className="relative bg-gradient-to-br from-white to-blue-100 p-3 rounded-2xl shadow-xl">
                    <Radio className="h-7 w-7 text-blue-600" />
                  </div>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center">
                    <span className="text-2xl font-black text-white tracking-tighter">Rádio</span>
                    <span className="text-2xl font-black text-gradient bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent ml-1 tracking-tighter">
                      Jobs
                    </span>
                  </div>
                  <div className="text-[10px] uppercase text-blue-300 font-bold tracking-[0.2em] leading-none mt-1">
                    Sua música, seu mundo
                  </div>
                </div>
              </Link>

              <nav className="hidden xl:flex items-center bg-white/5 rounded-2xl px-2 p-1 border border-white/10 backdrop-blur-sm absolute left-[42%] -translate-x-1/2">
                <Link
                  to="/"
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition-all duration-300 text-sm ${
                    isActive('/')
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Radio size={16} />
                  <span>Início</span>
                </Link>

                <button
                  type="button"
                  onClick={openStatsModal}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition-all duration-300 text-sm ${
                    statsModalOpen
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg'
                      : 'text-amber-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <BarChart3 size={16} />
                  <span>Estatística</span>
                </button>

                {secondaryNavItems.map(({ to, label, icon: Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition-all duration-300 text-sm ${
                      isActive(to)
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{label}</span>
                  </Link>
                ))}

                <div className="relative group">
                  <button
                    type="button"
                    onMouseEnter={() => setDropdownOpen(true)}
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold text-gray-300 hover:bg-white/10 hover:text-white transition-all text-sm"
                  >
                    <span>Mais</span>
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {dropdownOpen && (
                    <div
                      onMouseLeave={() => setDropdownOpen(false)}
                      className="absolute top-full left-0 mt-2 w-48 bg-[#1e293b] border border-white/10 rounded-2xl shadow-2xl p-2"
                    >
                      {externalLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center space-x-3 px-4 py-3 rounded-xl text-sm text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
                        >
                          <link.icon size={14} />
                          <span>{link.label}</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </nav>

              <div className="hidden lg:flex items-center space-x-3 ml-auto">
                <div className="flex items-center space-x-2 mr-4 text-gray-400">
                  <a href="#" className="hover:text-pink-500 transition-colors">
                    <Instagram size={18} />
                  </a>
                  <a href="#" className="hover:text-blue-500 transition-colors">
                    <Facebook size={18} />
                  </a>
                  <a href="#" className="hover:text-red-500 transition-colors">
                    <Youtube size={18} />
                  </a>
                </div>

                <div className="h-8 w-px bg-white/10 mx-2"></div>

                <a
                  href="https://apps.apple.com/us/app/triode-internet-radio/id1446513724"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl font-bold bg-white text-black hover:bg-gray-200 transition-all text-xs"
                >
                  <Smartphone size={14} />
                  <span>iOS</span>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.paqapaqa.radiomobi"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-2 px-3 py-2 rounded-xl font-bold text-white border border-white/20 hover:bg-white/10 transition-all text-xs"
                >
                  <Sparkles size={14} />
                  <span>Android</span>
                </a>

                <a
                  href="https://wa.me/5531982845056?text=Quero%20adicionar%20minha%20R%C3%A1dio"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-xl font-bold hover:scale-105 transition-all shadow-lg text-xs whitespace-nowrap flex items-center space-x-2"
                >
                  <MessageCircle size={14} />
                  <span>Anuncie sua Rádio</span>
                </a>
              </div>

              <button
                type="button"
                className="lg:hidden bg-white/10 backdrop-blur-sm p-3 rounded-2xl border border-white/20 text-white ml-auto"
                onClick={toggleMobileMenu}
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/90 backdrop-blur-lg overflow-y-auto">
          <div className="min-h-screen p-4 flex flex-col">
            <div className="flex justify-between items-center mb-6 px-2">
              <span className="text-xl font-bold text-white">Menu Principal</span>
              <button
                type="button"
                onClick={toggleMobileMenu}
                className="text-white bg-white/10 p-2 rounded-full"
              >
                <X size={24} />
              </button>
            </div>

            <nav className="space-y-2">
              <p className="text-[10px] uppercase font-bold text-gray-500 ml-4 mb-2 tracking-widest">
                Navegação
              </p>

              <Link
                to="/"
                className={`flex items-center space-x-4 p-4 rounded-2xl ${
                  isActive('/') ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-300'
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Radio size={20} />
                <span className="font-semibold">Início</span>
              </Link>

              <button
                type="button"
                onClick={openStatsModal}
                className="w-full flex items-center space-x-4 p-4 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-200"
              >
                <BarChart3 size={20} />
                <span className="font-semibold">Estatística</span>
              </button>

              {secondaryNavItems.map(({ to, label, icon: Icon }) => (
                <Link
                  key={to}
                  to={to}
                  className={`flex items-center space-x-4 p-4 rounded-2xl ${
                    isActive(to) ? 'bg-blue-600 text-white' : 'bg-white/5 text-gray-300'
                  }`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Icon size={20} />
                  <span className="font-semibold">{label}</span>
                </Link>
              ))}

              <p className="text-[10px] uppercase font-bold text-gray-500 ml-4 mt-6 mb-2 tracking-widest">
                Links Externos
              </p>
              <div className="grid grid-cols-1 gap-2">
                {externalLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-4 p-4 rounded-2xl bg-white/5 text-gray-300 border border-white/5"
                  >
                    <link.icon size={20} className="text-blue-400" />
                    <span className="font-semibold">{link.label}</span>
                  </a>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 mt-6">
                <a
                  href="https://wa.me/5531982845056"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center p-4 rounded-2xl bg-green-500 text-white font-bold w-full mb-4"
                >
                  <MessageCircle size={20} className="mr-2" />
                  Cadastrar Rádio
                </a>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="https://apps.apple.com/us/app/triode-internet-radio/id1446513724"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 p-4 rounded-2xl bg-white text-black font-bold"
                  >
                    <Smartphone size={18} />
                    <span>App iOS</span>
                  </a>

                  <a
                    href="https://play.google.com/store/apps/details?id=com.paqapaqa.radiomobi"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center space-x-2 p-4 rounded-2xl bg-white/10 text-white font-bold border border-white/10"
                  >
                    <Sparkles size={18} />
                    <span>Android</span>
                  </a>
                </div>
              </div>
            </nav>
          </div>
        </div>
      )}

      {statsModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-6"
          onClick={closeStatsModal}
        >
          <div
            className="w-full max-w-5xl max-h-[88vh] bg-[#0f172a] border border-white/15 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#131e36]">
              <div className="flex items-center gap-3">
                {selectedRadio ? (
                  <button
                    type="button"
                    onClick={() => setSelectedRadio(null)}
                    className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                    aria-label="Voltar para a lista de rádios"
                  >
                    <ArrowLeft size={20} />
                  </button>
                ) : (
                  <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400/30 text-amber-300">
                    <BarChart3 size={22} />
                  </div>
                )}
                <div>
                  <h2 className="text-lg sm:text-xl font-black tracking-tight">
                    {selectedRadio ? selectedRadio.name : 'Estatística das Rádios'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {selectedRadio
                      ? `${selectedRadio.country} · ${selectedRadio.genre} · Fixo 24h · Renova em ${formatRemainingTime(snapshotExpiresAt)}`
                      : `Consulta #${consultationCount} · ${statsSource} · Renova em ${formatRemainingTime(snapshotExpiresAt)}`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!selectedRadio && (
                  <>
                    <button
                      type="button"
                      disabled={loadingStats}
                      onClick={() => void consultStats({ simplifiedName: statsSearch })}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      <Shuffle size={15} />
                      <span>Fixo 24h</span>
                    </button>
                    <button
                      type="button"
                      disabled={loadingStats}
                      onClick={() => void consultStats({ simplifiedName: statsSearch })}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors"
                    >
                      <RefreshCw size={15} className={loadingStats ? 'animate-spin' : ''} />
                      <span>Verificar</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={closeStatsModal}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                  aria-label="Fechar popup de estatísticas"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {selectedRadio ? (
              <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-white/10 bg-[#0d1629]">
                <button
                  type="button"
                  onClick={() => setDetailTab('states')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    detailTab === 'states'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <MapPin size={15} />
                  <span>Audiência nos Estados do Brasil (27)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDetailTab('world')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    detailTab === 'world'
                      ? 'bg-purple-600 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Globe size={15} />
                  <span>Audiência no Mundo (18 países)</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 px-5 py-3 border-b border-white/10 bg-[#0d1629]">
                <button
                  type="button"
                  onClick={() => {
                    setStatsTab('radios');
                    setStatsSearch('');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    statsTab === 'radios'
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Radio size={15} />
                  <span>Por Rádio</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStatsTab('states');
                    setStatsSearch('');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    statsTab === 'states'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <MapPin size={15} />
                  <span>Estados do Brasil (27)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setStatsTab('world');
                    setStatsSearch('');
                  }}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors ${
                    statsTab === 'world'
                      ? 'bg-purple-600 text-white shadow'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <Globe size={15} />
                  <span>Mundo / Países (18)</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 px-5 py-4 border-b border-white/10 bg-[#0b1222]">
              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Users size={15} className="text-blue-400" />
                  <span>Total de Acessos</span>
                </div>
                <div className="text-xl font-black mt-1 text-white">
                  {summary.totalAccesses.toLocaleString('pt-BR')}
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Clock size={15} className="text-emerald-400" />
                  <span>Tempo Total Ouvido</span>
                </div>
                <div className="text-xl font-black mt-1 text-emerald-300">
                  {formatDuration(summary.totalMinutes)}
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5">
                <div className="flex items-center gap-2 text-xs text-slate-400 font-semibold">
                  <Radio size={15} className="text-amber-400" />
                  <span>Amostra / Média</span>
                </div>
                <div className="text-xl font-black mt-1 text-amber-300">
                  {summary.countLabel} · {summary.avgMinutes} min
                </div>
              </div>
            </div>

            {!selectedRadio && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (statsTab === 'radios') {
                    void consultStats({ simplifiedName: statsSearch });
                  }
                }}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-white/10"
              >
                <div className="flex flex-1 min-w-[240px] gap-2">
                  <div className="relative flex-1">
                    <Search
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      value={statsSearch}
                      onChange={(e) => setStatsSearch(e.target.value)}
                      placeholder={
                        statsTab === 'radios'
                          ? 'Buscar rádio pelo nome...'
                          : statsTab === 'states'
                          ? 'Buscar estado ou região do Brasil...'
                          : 'Buscar país ou continente...'
                      }
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  {statsTab === 'radios' && (
                    <button
                      type="submit"
                      disabled={loadingStats}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs sm:text-sm font-bold transition-colors whitespace-nowrap"
                    >
                      Buscar
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSortBy('random')}
                    className={`px-3 py-2 rounded-xl font-bold border transition-colors ${
                      sortBy === 'random'
                        ? 'bg-amber-600 border-amber-500 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    Aleatório
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy('accesses')}
                    className={`px-3 py-2 rounded-xl font-bold border transition-colors ${
                      sortBy === 'accesses'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    Maior acesso
                  </button>
                  <button
                    type="button"
                    onClick={() => setSortBy('time')}
                    className={`px-3 py-2 rounded-xl font-bold border transition-colors ${
                      sortBy === 'time'
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    Maior tempo ouvido
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-y-auto flex-1 px-5 py-3">
              {selectedRadio ? (
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 bg-[#0f172a] text-slate-400 text-xs uppercase border-b border-white/10">
                    <tr>
                      <th className="py-2.5 pr-3">#</th>
                      <th className="py-2.5 px-3">
                        {detailTab === 'states' ? 'Estado (UF)' : 'País'}
                      </th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Região</th>
                      <th className="py-2.5 px-3 text-right">Audiência</th>
                      <th className="py-2.5 px-3 text-right hidden md:table-cell">Participação</th>
                      <th className="py-2.5 pl-3 text-right">Tempo Ouvido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(detailTab === 'states'
                      ? selectedRadio.byBrazilState
                      : selectedRadio.byWorldCountry
                    ).map((item, index) => (
                      <tr key={`${selectedRadio.id}-${item.code}`} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-3 font-bold text-slate-500">{index + 1}</td>
                        <td className="py-3 px-3 font-bold text-white">
                          <span className="inline-block px-1.5 py-0.5 mr-2 rounded bg-white/10 text-[11px] font-black text-amber-300">
                            {item.code}
                          </span>
                          {item.name}
                        </td>
                        <td className="py-3 px-3 text-slate-400 hidden sm:table-cell">
                          {item.region}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-blue-300">
                          {item.accesses.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-3 px-3 text-right hidden md:table-cell">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                                style={{ width: `${Math.min(100, item.sharePercent * 4)}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-300 w-10 text-right">
                              {item.sharePercent}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pl-3 text-right font-semibold text-emerald-300">
                          {formatDuration(item.totalMinutes)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : loadingStats && statsTab === 'radios' ? (
                <div className="py-14 flex flex-col items-center justify-center gap-3 text-slate-300">
                  <Loader2 size={28} className="animate-spin text-amber-400" />
                  <p className="text-sm font-medium text-center">
                    {fetchProgress || 'Carregando estatísticas...'}
                  </p>
                </div>
              ) : statsTab === 'radios' ? (
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 bg-[#0f172a] text-slate-400 text-xs uppercase border-b border-white/10">
                    <tr>
                      <th className="py-2.5 pr-3">#</th>
                      <th className="py-2.5 px-3">Rádio</th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">País / Estilo</th>
                      <th className="py-2.5 px-3 text-right">Acessos</th>
                      <th className="py-2.5 px-3 text-right hidden md:table-cell">Tempo Ouvido</th>
                      <th className="py-2.5 pl-3 text-right">Por Região</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredStats.map((radio, index) => (
                      <tr key={radio.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-3 font-bold text-slate-500">{index + 1}</td>
                        <td className="py-3 px-3 font-bold text-white">{radio.name}</td>
                        <td className="py-3 px-3 text-slate-400 hidden sm:table-cell">
                          {radio.country} · {radio.genre}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-blue-300">
                          {radio.accesses.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-3 px-3 text-right font-semibold text-emerald-300 hidden md:table-cell">
                          {formatDuration(radio.totalMinutes)}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedRadio(radio);
                              setDetailTab('states');
                            }}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-bold transition-colors whitespace-nowrap"
                          >
                            <MapPin size={12} />
                            <span>Ver estados/mundo</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                    {filteredStats.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          Nenhuma rádio encontrada para o filtro informado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse text-sm">
                  <thead className="sticky top-0 bg-[#0f172a] text-slate-400 text-xs uppercase border-b border-white/10">
                    <tr>
                      <th className="py-2.5 pr-3">#</th>
                      <th className="py-2.5 px-3">
                        {statsTab === 'states' ? 'Estado (UF)' : 'País'}
                      </th>
                      <th className="py-2.5 px-3 hidden sm:table-cell">Região</th>
                      <th className="py-2.5 px-3 text-right">Rádios</th>
                      <th className="py-2.5 px-3 text-right">Audiência</th>
                      <th className="py-2.5 px-3 text-right hidden md:table-cell">Participação</th>
                      <th className="py-2.5 pl-3 text-right">Tempo Ouvido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(statsTab === 'states' ? filteredStates : filteredWorld).map((item, index) => (
                      <tr key={item.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-3 font-bold text-slate-500">{index + 1}</td>
                        <td className="py-3 px-3 font-bold text-white">
                          <span className="inline-block px-1.5 py-0.5 mr-2 rounded bg-white/10 text-[11px] font-black text-amber-300">
                            {item.code}
                          </span>
                          {item.name}
                        </td>
                        <td className="py-3 px-3 text-slate-400 hidden sm:table-cell">
                          {item.region}
                        </td>
                        <td className="py-3 px-3 text-right text-slate-300">
                          {item.activeRadios.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-3 px-3 text-right font-extrabold text-blue-300">
                          {item.accesses.toLocaleString('pt-BR')}
                        </td>
                        <td className="py-3 px-3 text-right hidden md:table-cell">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-emerald-400 rounded-full"
                                style={{ width: `${Math.min(100, item.sharePercent * 4)}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-300 w-10 text-right">
                              {item.sharePercent}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 pl-3 text-right font-semibold text-emerald-300">
                          {formatDuration(item.totalMinutes)}
                        </td>
                      </tr>
                    ))}
                    {(statsTab === 'states' ? filteredStates : filteredWorld).length === 0 && (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-400">
                          Nenhum resultado encontrado para o filtro informado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;