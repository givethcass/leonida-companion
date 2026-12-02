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
  'leonida-abre-sus-puertas': 'sunset', 'parche-1-01': 'ambrosia', 'cinco-miradores-para-tu-primera-semana': 'mount-kalaga',
  'problema-conocido-radio-sin-sonido': 'port-gellhorn', 'fin-de-semana-de-atardeceres': 'leonida-keys', 'parche-1-02': 'vice-city',
  'online-llega-el-14-de-abril': 'online',
};
const BY_KIND: Record<NewsKind, SceneName> = { launch: 'sunset', patch: 'ambrosia', guide: 'mount-kalaga', 'known-issue': 'port-gellhorn', event: 'leonida-keys', online: 'online' };
export const newsScene = (n: NewsItem): SceneName => BY_ID[n.id] ?? BY_KIND[n.kind];
