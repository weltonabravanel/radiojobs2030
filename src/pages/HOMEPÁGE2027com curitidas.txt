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
  Share2,
  Check,
  ThumbsUp,
  ThumbsDown,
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

// Constantes oficiais da Rádio Jobs para compartilhamento
const SITE_SHARE_URL = 'https://www.radiojobs.com.br';
const RADIOJOBS_BRAND_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const FALLBACK_RADIO_LOGO = 'https://radiojobs.com.br/marcajobs.jpeg';
const SECTION_DISPLAY_COUNT = 12;

// Servidores Radio Browser com fallback automático
const RADIO_BROWSER_MIRRORS = [
  'https://de2.api.radio-browser.info/json',
  'https://de1.api.radio-browser.info/json',
  'https://fi1.api.radio-browser.info/json',
];

// Lista estática de dados das rádios (Stories)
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
  { name: 'Rádio Kboing', logo: 'https://img.radios.com.br/radio/lg/radio29604_1653915617.jpg', url: ' https://www.kboingfm.com.br' },
  { name: 'Rádio Melodia', logo: 'https://img.radios.com.br/radio/lg/radio13848_1439401456.jpg', url: 'http://www.melodia.com.br/' },
  { name: 'Web Vintage Radio', logo: 'https://img.radios.com.br/radio/lg/radio61905_1558962314.jpg', url: 'https://www.sistemavintage.com/' },
];

// Lista de Nomes para busca (Tags Sugestivas)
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

// Dados para "Explore por gênero"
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

// Lista completa dos 27 Estados Brasileiros (UFs) para a seção "Rádios por estado"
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

interface StationReactionData {
  likes: number;
  dislikes: number;
  userReaction: 'like' | 'dislike' | null;
}

// Gera números fictícios iniciais de curtidas e descurtidas de forma determinística por rádio (sem ficar subindo aleatoriamente)
const generateInitialStationReactions = (stationuuid: string): StationReactionData => {
  let hash = 0;
  for (let i = 0; i < stationuuid.length; i++) {
    hash = (hash * 31 + stationuuid.charCodeAt(i)) >>> 0;
  }
  const likes = 140 + (hash % 4850); // Entre 140 e 4.989 curtidas fictícias fixas
  const dislikes = 2 + ((hash >> 4) % 48); // Entre 2 e 49 descurtidas fictícias fixas
  return {
    likes,
    dislikes,
    userReaction: null,
  };
};

// Formata números grandes de curtidas (ex: 1250 -> 1,2 mil)
const formatReactionCount = (count: number): string => {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1).replace('.', ',')}k`;
  }
  return String(count);
};

// Atualiza dinamicamente as meta tags Open Graph / Twitter da página para exibição com logo
const updateSocialMetaTags = (station?: RadioStation | null) => {
  const stationName = station?.name?.trim() || 'Rádio Jobs';
  const stationLogo =
    station?.favicon && station.favicon.startsWith('http')
      ? station.favicon
      : RADIOJOBS_BRAND_LOGO;

  const sharePageUrl = station
    ? `${SITE_SHARE_URL}/?radio=${encodeURIComponent(stationName)}&logo=${encodeURIComponent(
        stationLogo
      )}&brandLogo=${encodeURIComponent(RADIOJOBS_BRAND_LOGO)}`
    : SITE_SHARE_URL;

  const title = station
    ? `Estou ouvindo ${stationName} ao vivo na Rádio Jobs!`
    : 'Rádio Jobs - Ouça rádios brasileiras ao vivo';

  const description = station
    ? `Sintonize agora ${stationName} ao vivo gratuitamente em www.radiojobs.com.br`
    : 'Ouça as melhores rádios do Brasil e do mundo ao vivo em www.radiojobs.com.br';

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

// Carrega uma imagem via Canvas com tratamento seguro de CORS
const loadImageForCanvas = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

// Gera e baixa um card PNG personalizado (Logo Rádio Jobs + Logo da Rádio + www.radiojobs.com.br) para Instagram
const downloadInstagramShareCard = async (stationName: string, stationLogoUrl: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fundo degradê escuro moderno
  const bgGradient = ctx.createLinearGradient(0, 0, 1080, 1080);
  bgGradient.addColorStop(0, '#064e3b');
  bgGradient.addColorStop(0.5, '#0f172a');
  bgGradient.addColorStop(1, '#020617');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, 1080, 1080);

  // Moldura dourada
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, 1008, 1008);

  const [brandImg, radioImg] = await Promise.all([
    loadImageForCanvas(RADIOJOBS_BRAND_LOGO),
    loadImageForCanvas(stationLogoUrl),
  ]);

  // Logo Rádio Jobs no topo
  if (brandImg) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(430, 85, 220, 110, 20);
    ctx.clip();
    ctx.drawImage(brandImg, 430, 85, 220, 110);
    ctx.restore();
  }

  // Badge AO VIVO
  ctx.fillStyle = '#16a34a';
  ctx.beginPath();
  ctx.roundRect(410, 230, 260, 48, 24);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('● OUVINDO AO VIVO', 540, 262);

  // Logo central da rádio que está tocando
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(350, 320, 380, 380, 48);
  ctx.fill();
  ctx.clip();
  if (radioImg) {
    ctx.drawImage(radioImg, 350, 320, 380, 380);
  } else if (brandImg) {
    ctx.drawImage(brandImg, 350, 320, 380, 380);
  }
  ctx.restore();

  // Nome da rádio
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px sans-serif';
  ctx.textAlign = 'center';
  const truncatedName =
    stationName.length > 26 ? `${stationName.slice(0, 25)}...` : stationName;
  ctx.fillText(truncatedName, 540, 775);

  // Chamada + Link oficial www.radiojobs.com.br
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('Ouça grátis agora em:', 540, 855);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.fillText('www.radiojobs.com.br', 540, 915);

  try {
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `radiojobs-${stationName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.warn('Não foi possível exportar a imagem por restrição CORS:', err);
  }
};

// Seleciona aleatoriamente `count` rádios diferentes das que estavam sendo exibidas antes
const pickDifferentStations = (
  pool: RadioStation[],
  previousList: RadioStation[],
  count: number,
  extraExcludeIds?: Set<string>
): RadioStation[] => {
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

// Ícones SVG oficiais das redes sociais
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

  // States do player integrado / fallback direto para garantir reprodução imediata
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [localActiveStation, setLocalActiveStation] = useState<RadioStation | null>(null);
  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsBuffering, setLocalIsBuffering] = useState(false);
  const [localVolume, setLocalVolume] = useState(0.85);
  const [localMuted, setLocalMuted] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Toast de confirmação ao compartilhar (especialmente útil para Instagram)
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  // Estado persistente de Curtir / Descurtir por estação (números fictícios fixos + interação manual do usuário)
  const [stationReactions, setStationReactions] = useState<Record<string, StationReactionData>>(() => {
    try {
      const saved = localStorage.getItem('radiojobs_station_reactions_v1');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Obtém os dados de curtidas/descurtidas de uma rádio (gerando o valor fictício uma única vez se ainda não existir)
  const getStationReaction = useCallback(
    (stationuuid: string): StationReactionData => {
      if (stationReactions[stationuuid]) {
        return stationReactions[stationuuid];
      }
      return generateInitialStationReactions(stationuuid);
    },
    [stationReactions]
  );

  // Manipula o clique manual nos botões Curtir e Descurtir (apenas incrementa/decrementa no clique do usuário)
  const handleToggleReaction = useCallback(
    (stationuuid: string, type: 'like' | 'dislike', e: React.MouseEvent) => {
      e.stopPropagation();

      setStationReactions((prev) => {
        const current = prev[stationuuid] || generateInitialStationReactions(stationuuid);
        let { likes, dislikes, userReaction } = current;

        if (userReaction === type) {
          // Desfaz a reação atual
          if (type === 'like') likes = Math.max(0, likes - 1);
          if (type === 'dislike') dislikes = Math.max(0, dislikes - 1);
          userReaction = null;
        } else {
          // Remove reação oposta se houver
          if (userReaction === 'like') likes = Math.max(0, likes - 1);
          if (userReaction === 'dislike') dislikes = Math.max(0, dislikes - 1);

          // Aplica a nova reação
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

  // Rádio ativa efetiva (prioriza o RadioContext se existir, senão usa o player local embutido)
  const activeStation: RadioStation | null = currentStation || localActiveStation;
  const isAudioPlaying: boolean = currentStation ? Boolean(contextIsPlaying) : localIsPlaying;

  // Atualiza meta tags da página sempre que a rádio ativa mudar
  useEffect(() => {
    updateSocialMetaTags(activeStation);
  }, [activeStation]);

  // Pools completos e listas exibidas para Rádios do Brasil, Mais Ouvidas e Em Destaque
  const [brazilPool, setBrazilPool] = useState<RadioStation[]>([]);
  const [brazilStations, setBrazilStations] = useState<RadioStation[]>([]);
  const [isRefreshingBrazil, setIsRefreshingBrazil] = useState(false);

  const [popularPool, setPopularPool] = useState<RadioStation[]>([]);
  const [popularStations, setPopularStations] = useState<RadioStation[]>([]);
  const [isRefreshingPopular, setIsRefreshingPopular] = useState(false);

  const [featuredPool, setFeaturedPool] = useState<RadioStation[]>([]);
  const [featuredStations, setFeaturedStations] = useState<RadioStation[]>([]);
  const [isRefreshingFeatured, setIsRefreshingFeatured] = useState(false);

  // State para os Stories aleatórios
  const [stories, setStories] = useState(STORIES_DATA);

  // Pool dinâmico vindo da API Radio Browser + 8 exibidas por vez ("Tocando agora nas rádios")
  const [playingNowPool, setPlayingNowPool] = useState<RadioStation[]>([]);
  const [playingNowList, setPlayingNowList] = useState<RadioStation[]>([]);
  const [loadingPlayingNow, setLoadingPlayingNow] = useState(true);
  const [isRefreshingPlayingNow, setIsRefreshingPlayingNow] = useState(false);

  // Loadings
  const [loadingPopular, setLoadingPopular] = useState(false);
  const [loadingBrazil, setLoadingBrazil] = useState(false);

  // States para busca por Tags (Topo)
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [tagStations, setTagStations] = useState<RadioStation[]>([]);
  const [loadingTag, setLoadingTag] = useState(false);

  // States para busca por Gênero ("Explore por gênero")
  const [selectedGenre, setSelectedGenre] = useState<{ name: string; tag: string } | null>(null);
  const [genreStations, setGenreStations] = useState<RadioStation[]>([]);
  const [loadingGenre, setLoadingGenre] = useState(false);

  // States para busca por Estado ("Rádios por estado")
  const [selectedState, setSelectedState] = useState<{ uf: string; name: string; query: string } | null>(null);
  const [stateStations, setStateStations] = useState<RadioStation[]>([]);
  const [loadingState, setLoadingState] = useState(false);
  const [stateFilterText, setStateFilterText] = useState('');

  // Função centralizada de compartilhamento (WhatsApp, Facebook, X, LinkedIn e Instagram)
  // Sempre envia para www.radiojobs.com.br levando a logo da Rádio Jobs + logo da rádio ouvida
  const handleShareStation = useCallback(
    async (
      platform: SocialPlatform,
      targetStation?: RadioStation | null,
      e?: React.MouseEvent
    ) => {
      if (e) e.stopPropagation();

      const stationToShare = targetStation || activeStation;
      const stationName = stationToShare?.name?.trim() || 'Rádio Jobs';
      const stationLogo =
        stationToShare?.favicon && stationToShare.favicon.startsWith('http')
          ? stationToShare.favicon
          : RADIOJOBS_BRAND_LOGO;

      // Atualiza imediatamente as meta tags da página com a logo da rádio e a logo da Rádio Jobs
      updateSocialMetaTags(stationToShare);

      // URL oficial www.radiojobs.com.br com os metadados da rádio ouvida e das duas logos
      const shareUrl = stationToShare
        ? `${SITE_SHARE_URL}/?radio=${encodeURIComponent(stationName)}&logo=${encodeURIComponent(
            stationLogo
          )}&brandLogo=${encodeURIComponent(RADIOJOBS_BRAND_LOGO)}`
        : `${SITE_SHARE_URL}/?brandLogo=${encodeURIComponent(RADIOJOBS_BRAND_LOGO)}`;

      const shareText = stationToShare
        ? `📻 Estou ouvindo ${stationName} ao vivo na Rádio Jobs! Acesse e ouça grátis:`
        : `📻 Ouça as melhores rádios do Brasil ao vivo na Rádio Jobs!`;

      const encodedUrl = encodeURIComponent(shareUrl);
      const encodedFullMessage = encodeURIComponent(`${shareText} ${shareUrl}`);
      const encodedShortText = encodeURIComponent(shareText);

      if (platform === 'whatsapp') {
        window.open(`https://api.whatsapp.com/send?text=${encodedFullMessage}`, '_blank', 'noopener,noreferrer');
        return;
      }

      if (platform === 'facebook') {
        window.open(
          `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedShortText}`,
          '_blank',
          'noopener,noreferrer,width=640,height=560'
        );
        return;
      }

      if (platform === 'x') {
        window.open(
          `https://twitter.com/intent/tweet?text=${encodedShortText}&url=${encodedUrl}`,
          '_blank',
          'noopener,noreferrer,width=640,height=480'
        );
        return;
      }

      if (platform === 'linkedin') {
        window.open(
          `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
          '_blank',
          'noopener,noreferrer,width=640,height=560'
        );
        return;
      }

      if (platform === 'instagram') {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
          }
        } catch (err) {
          console.warn('Não foi possível copiar automaticamente:', err);
        }

        await downloadInstagramShareCard(stationName, stationLogo);

        setShareFeedback(
          `Card da "${stationName}" baixado e link ${SITE_SHARE_URL} copiado! Cole no seu Instagram.`
        );
        setTimeout(() => setShareFeedback(null), 5500);

        window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
      }
    },
    [activeStation]
  );

  // Barra de botões Curtir e Descurtir reutilizável
  const renderLikeDislikeButtons = (station: RadioStation, variant: 'square' | 'card' = 'card') => {
    const reaction = getStationReaction(station.stationuuid);
    const isLiked = reaction.userReaction === 'like';
    const isDisliked = reaction.userReaction === 'dislike';

    if (variant === 'square') {
      return (
        <div
          className="flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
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
      <div
        className="flex items-center gap-1.5"
        onClick={(e) => e.stopPropagation()}
      >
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

  // Barra compacta de botões de compartilhamento (WhatsApp, Facebook, X, LinkedIn, Instagram)
  const renderShareButtonsBar = (station: RadioStation, compact = false) => {
    const btnSize = compact ? 'w-6 h-6' : 'w-7 h-7';
    return (
      <div
        className="flex items-center gap-1"
        onClick={(e) => e.stopPropagation()}
        title="Compartilhar esta rádio em www.radiojobs.com.br"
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
          title="Compartilhar no Instagram (baixa card + copia www.radiojobs.com.br)"
          className={`${btnSize} rounded-full bg-pink-500/15 text-pink-600 hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 hover:text-white flex items-center justify-center transition-colors`}
        >
          {SocialIcons.instagram}
        </button>
      </div>
    );
  };

  // Controla volume/mute no elemento <audio> de fallback
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = localMuted ? 0 : localVolume;
    }
  }, [localVolume, localMuted]);

  // Para o áudio local caso o RadioContext assuma uma estação externa
  useEffect(() => {
    if (currentStation && audioRef.current) {
      audioRef.current.pause();
      setLocalActiveStation(null);
      setLocalIsPlaying(false);
    }
  }, [currentStation]);

  // Busca as rádios ao vivo diretamente dos mirrors do Radio Browser (de2 -> de1 -> fi1)
  const fetchLiveRadioBrowserPool = useCallback(async () => {
    setLoadingPlayingNow(true);
    const endpoint = '/stations/search?countrycode=BR&limit=60&order=clicktrend&reverse=true&hidebroken=true';

    const mirrors = [...RADIO_BROWSER_MIRRORS].sort(() => Math.random() - 0.5);

    for (const baseUrl of mirrors) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 7000);

        const response = await fetch(`${baseUrl}${endpoint}`, {
          signal: controller.signal,
          headers: { Accept: 'application/json' },
        });
        clearTimeout(timeoutId);

        if (!response.ok) continue;

        const data: RadioStation[] = await response.json();
        const validStations = data.filter((st) => st && st.name && (st.url_resolved || st.url));

        if (validStations.length > 0) {
          setPlayingNowPool(validStations);
          setPlayingNowList([...validStations].sort(() => Math.random() - 0.5).slice(0, 8));
          setLoadingPlayingNow(false);
          return;
        }
      } catch (err) {
        console.warn(`Mirror ${baseUrl} indisponível, tentando próximo servidor...`, err);
      }
    }

    setLoadingPlayingNow(false);
  }, []);

  useEffect(() => {
    fetchLiveRadioBrowserPool();
  }, [fetchLiveRadioBrowserPool]);

  // Atualização automática de "Tocando agora nas rádios" a cada 25 segundos (8 rádios diferentes do pool da API)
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

  // Atualização automática de "Rádios do Brasil" a cada 25 segundos (sempre rádios diferentes)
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

  // Atualização automática de "Mais Ouvidas" a cada 25 segundos (sempre rádios diferentes)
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

  // Atualização automática de "Em Destaque" a cada 25 segundos (sempre rádios diferentes)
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

  // Função para limpar a busca de Tags
  const clearTagSearch = () => {
    setSelectedTag(null);
    setTagStations([]);
  };

  // Função para lidar com clique na Tag (Busca por NOME + PAÍS: Brasil)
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
      setTagStations(data);
    } catch (err) {
      console.error(`Erro ao buscar rádio ${tagName} no Brasil:`, err);
    } finally {
      setLoadingTag(false);
    }
  };

  // Inicia ou alterna Play/Pause no player local HTML5
  const playWithLocalPlayer = async (station: RadioStation) => {
    const streamUrl = station.url_resolved || station.url;
    if (!streamUrl || !audioRef.current) return;

    setAudioError(null);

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

  // Aciona o player oficial do projeto (RadioContext) e garante reprodução imediata
  const handlePlayNowClick = async (station: RadioStation, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const isSameInContext = currentStation?.stationuuid === station.stationuuid;

    if (isSameInContext && typeof togglePlay === 'function') {
      togglePlay();
      return;
    }

    if (typeof playStation === 'function') {
      try {
        await playStation(station);
        setTimeout(() => {
          const hasGlobalAudio = document.querySelector('audio:not(#home-fallback-audio)');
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
  };

  // Formata o subtítulo (tags/estilo) vindo da API Radio Browser
  const formatStationSubtitle = (station: RadioStation) => {
    if (station.tags && station.tags.trim().length > 0) {
      return station.tags
        .split(',')
        .slice(0, 3)
        .map((t) => t.trim())
        .filter(Boolean)
        .join(' • ');
    }
    return station.state ? `Transmissão ao vivo • ${station.state}` : 'Programação ao vivo • Brasil';
  };

  // Grade exclusiva em quadradinhos (estilo tile quadrado) com Curtir, Descurtir e Compartilhar
  const renderSquareTilesGrid = (
    stationsList: RadioStation[],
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
          const isStationPlaying = isSelected && isAudioPlaying;
          const isStationBuffering =
            localActiveStation?.stationuuid === station.stationuuid && localIsBuffering;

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
                src={station.favicon || FALLBACK_RADIO_LOGO}
                alt={station.name}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />

              {/* Gradiente inferior para legibilidade do nome da rádio e dos botões */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/35 to-black/30" />

              {/* Badge superior (Ao vivo / UF) */}
              <div className="absolute top-2 left-2 right-2 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/65 text-yellow-300 backdrop-blur-xs truncate">
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse flex-shrink-0" />
                  {station.state || 'BR'}
                </span>

                {isStationPlaying && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-green-600 text-white shadow-xs">
                    Tocando
                  </span>
                )}
              </div>

              {/* Botão central de Play/Pause */}
              <button
                type="button"
                aria-label={isStationPlaying ? `Pausar ${station.name}` : `Ouvir ${station.name}`}
                onClick={(e) => handlePlayNowClick(station, e)}
                className={`absolute top-[34%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-200 ${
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

              {/* Rodapé do quadradinho: Nome + Botões Curtir/Descurtir + Compartilhamento */}
              <div className="absolute bottom-0 inset-x-0 p-2 text-left flex flex-col gap-1.5">
                <h3 className="text-xs sm:text-sm font-bold text-white truncate drop-shadow-xs">
                  {station.name.trim()}
                </h3>

                {/* Botões Curtir e Descurtir com contador fictício fixo */}
                {renderLikeDislikeButtons(station, 'square')}

                {/* Barra de compartilhamento */}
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

  // Renderizador reutilizável dos cards (mobile e desktop) com player integrado, curtir/descurtir e compartilhamento
  const renderInteractiveCardsGrid = (
    stationsList: RadioStation[],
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
          const isStationPlaying = isSelected && isAudioPlaying;
          const isStationBuffering =
            localActiveStation?.stationuuid === station.stationuuid && localIsBuffering;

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
                {/* Capa Quadrada + Overlay Play */}
                <div className="relative w-full aspect-square sm:w-14 sm:h-14 sm:aspect-auto rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 shadow-sm bg-gray-50">
                  <img
                    src={station.favicon || FALLBACK_RADIO_LOGO}
                    alt={station.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = FALLBACK_RADIO_LOGO;
                    }}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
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

                {/* Informações da Rádio + Botão Play */}
                <div className="flex items-center justify-between gap-2 flex-1 min-w-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="text-[10px] sm:text-[11px] font-bold text-green-600 truncate flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse flex-shrink-0"></span>
                        {station.state || station.country || 'Brasil'}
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
                    <p className="text-[11px] sm:text-xs text-gray-500 truncate flex items-center gap-1 mt-0.5 capitalize">
                      <Music className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                      {formatStationSubtitle(station)}
                    </p>
                  </div>

                  {/* Botão Dedicado de Play/Pause do Player */}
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

              {/* Barra inferior com Curtir/Descurtir + Compartilhamento */}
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

  // Função para lidar com clique em "Explore por gênero"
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
      setGenreStations(data);
    } catch (err) {
      console.error(`Erro ao buscar gênero ${genre.name}:`, err);
    } finally {
      setLoadingGenre(false);
    }
  };

  // Função para lidar com clique em "Rádios por estado"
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
      setStateStations(data);
    } catch (err) {
      console.error(`Erro ao buscar rádios do estado ${stateObj.name}:`, err);
    } finally {
      setLoadingState(false);
    }
  };

  // Filtro rápido de estados no input da seção "Rádios por estado"
  const filteredStates = BRAZIL_STATES.filter(
    (st) =>
      st.name.toLowerCase().includes(stateFilterText.toLowerCase()) ||
      st.uf.toLowerCase().includes(stateFilterText.toLowerCase())
  );

  useEffect(() => {
    document.title = 'Rádio Jobs - Ouça rádios brasileiras';
    updateSocialMetaTags(null);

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
        let poolData: RadioStation[] | null = getFromCache('popularStationsPool60');

        if (!poolData || poolData.length === 0) {
          poolData = await fetchStations({}, 60);
          if (poolData && poolData.length > 0) {
            saveToCache('popularStationsPool60', poolData);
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
        let poolData: RadioStation[] | null = getFromCache('brazilStationsPool60');

        if (!poolData || poolData.length === 0) {
          poolData = await fetchStations({ country: 'Brazil' }, 60);
          if (poolData && poolData.length > 0) {
            saveToCache('brazilStationsPool60', poolData);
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

  return (
    <div className="flex flex-col pb-28">
      {/* Notificação flutuante ao compartilhar (ex.: Instagram) */}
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

      {/* Elemento de áudio embutido para garantir reprodução imediata */}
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

          <StationList
            stations={tagStations}
            isLoading={loadingTag}
            emptyMessage={`Nenhuma rádio brasileira encontrada com o nome "${selectedTag}".`}
          />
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

      {/* BARRA DE COMPARTILHAMENTO DO PORTAL / RÁDIO ATUAL */}
      <section className="w-full max-w-[1515px] mx-auto px-4 mb-8">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={activeStation?.favicon || RADIOJOBS_BRAND_LOGO}
              alt={activeStation?.name || 'Rádio Jobs'}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = RADIOJOBS_BRAND_LOGO;
              }}
              className="w-11 h-11 rounded-xl object-cover border border-gray-200 flex-shrink-0"
            />
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-green-600">
                {activeStation ? 'Compartilhe o que está ouvindo' : 'Compartilhe a Rádio Jobs'}
              </p>
              <p className="text-sm font-bold text-gray-900 truncate">
                {activeStation
                  ? `${activeStation.name.trim()} • www.radiojobs.com.br`
                  : 'Ouça rádios ao vivo em www.radiojobs.com.br'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-center">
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

      {/* ===================================================================== */}
      {/* SEÇÃO 1: TOCANDO AGORA NAS RÁDIOS (PLAYER INTEGRADO AO CLICAR)        */}
      {/* ===================================================================== */}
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
                Tocando agora nas rádios
                <span className="hidden sm:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-700 border border-green-200 uppercase tracking-wider">
                  Ao Vivo
                </span>
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Clique no botão Play de qualquer emissora para ouvir ao vivo agora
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

      {/* ===================================================================== */}
      {/* SEÇÃO 2: EXPLORE POR GÊNERO                                           */}
      {/* ===================================================================== */}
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
            <StationList
              stations={genreStations}
              isLoading={loadingGenre}
              emptyMessage={`Nenhuma rádio encontrada para o gênero "${selectedGenre.name}".`}
            />
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* SEÇÃO 3: RÁDIOS POR ESTADO                                            */}
      {/* ===================================================================== */}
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

              <StationList
                stations={stateStations}
                isLoading={loadingState}
                emptyMessage={`Nenhuma rádio encontrada no estado de ${selectedState.name} no momento.`}
              />
            </div>
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* SEÇÃO 4: RÁDIOS DO BRASIL                                             */}
      {/* ===================================================================== */}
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

      {/* ===================================================================== */}
      {/* SEÇÃO 5: MAIS OUVIDAS (EM QUADRADINHOS COM CURTIR E DESCURTIR)        */}
      {/* ===================================================================== */}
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

      {/* ===================================================================== */}
      {/* SEÇÃO 6: EM DESTAQUE                                                  */}
      {/* ===================================================================== */}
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
                Estações selecionadas em destaque com player integrado ao clicar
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

      {/* ===================================================================== */}
      {/* MINI PLAYER FIXO DE FALLBACK COM CURTIR/DESCURTIR E COMPARTILHAMENTO  */}
      {/* ===================================================================== */}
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
                className="w-11 h-11 rounded-xl object-cover border border-gray-700 flex-shrink-0"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-green-600/20 text-green-400 border border-green-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-ping" />
                    Ao vivo
                  </span>
                  {localActiveStation.state && (
                    <span className="text-xs text-gray-400 truncate">{localActiveStation.state}</span>
                  )}
                </div>
                <h4 className="text-sm md:text-base font-bold truncate text-white mt-0.5">
                  {localActiveStation.name.trim()}
                </h4>
              </div>
            </div>

            {/* Botões Curtir / Descurtir + Compartilhamento no Mini Player */}
            <div className="flex items-center gap-2 flex-wrap">
              {renderLikeDislikeButtons(localActiveStation, 'card')}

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
              {/* Controle de Volume */}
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

              {/* Botão Play/Pause */}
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

              {/* Fechar Player */}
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
    </div>
  );
};

export default HomePage;
