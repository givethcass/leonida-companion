import type { NewsItem, NewsKind } from '@/api/types';
import type { SceneName } from '@/ui/Scene';

type Tone = 'default' | 'amber' | 'pink' | 'green';
export const NEWS_KIND: Record<NewsKind, { label: string; tone: Tone }> = {
  launch: { label: 'Lanzamiento', tone: 'amber' },
  patch: { label: 'Parche', tone: 'default' },
  guide: { label: 'Guía', tone: 'green' },
  'known-issue': { label: 'Problema conocido', tone: 'pink' },
  event: { label: 'Evento', tone: 'amber' },
  online: { label: 'Online', tone: 'pink' },
};

// Each story gets an illustrated cover. Known stories pick a fitting scene; anything new falls back by kind.
const BY_ID: Record<string, SceneName> = {
  'leonida-abre-sus-puertas': 'sunset', 'guarda-tu-efectivo': 'leonida-keys', 'usa-el-modo-focus': 'mount-kalaga',
  'el-dia-dura-mas': 'port-gellhorn', 'viaje-rapido-sin-mapa': 'grassrivers', 'robos-con-plan': 'vice-city',
  'autos-robados-sin-dolor': 'ambrosia', 'baja-el-calor-policial': 'vice-city', 'reto-de-la-comunidad-flamencos': 'leonida-keys',
  'nueve-nominaciones-en-the-game-awards': 'online', 'parche-1-003': 'ambrosia',
  'record-en-el-primer-dia': 'vice-city', 'parche-1-002-002': 'port-gellhorn', 'parche-1-003-001': 'grassrivers',
  'juego-del-ano-en-the-game-awards': 'sunset', 'concurso-de-fotos-hora-dorada': 'leonida-keys', 'pc-y-online-todavia-sin-fecha': 'online', 'online-llega-el-14-de-abril': 'online',
  'el-mejor-noviembre-en-ee-uu': 'vice-city', 'solo-1-de-cada-9-termino-la-historia': 'mount-kalaga', 'ni-parche-1-004-ni-nieve': 'port-gellhorn', 'concurso-de-fotos-ultimo-atardecer': 'sunset', 'viene-un-ajuste-para-la-vineta': 'vice-city',
};
const BY_KIND: Record<NewsKind, SceneName> = { launch: 'sunset', patch: 'ambrosia', guide: 'mount-kalaga', 'known-issue': 'port-gellhorn', event: 'leonida-keys', online: 'online' };
export const newsScene = (n: NewsItem): SceneName => BY_ID[n.id] ?? BY_KIND[n.kind];
