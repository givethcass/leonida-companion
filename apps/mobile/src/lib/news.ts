import type { NewsKind } from '@/api/types';

type Tone = 'default' | 'amber' | 'pink' | 'green';
export const NEWS_KIND: Record<NewsKind, { label: string; tone: Tone }> = {
  launch: { label: 'Lanzamiento', tone: 'amber' },
  patch: { label: 'Parche', tone: 'default' },
  guide: { label: 'Guía', tone: 'green' },
  'known-issue': { label: 'Problema conocido', tone: 'pink' },
  event: { label: 'Evento', tone: 'amber' },
  online: { label: 'Online', tone: 'pink' },
};
