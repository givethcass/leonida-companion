// Shared look-ups: the painted art (the same files as the mobile app), colors per region and per place,
// and the labels and covers for each kind of news.
import type { NewsItem, NewsKind, PhotoArt, Protagonist, RegionId, TrophyTier } from './api';
import ambrosia from '@art/ambrosia.jpg';
import grassrivers from '@art/grassrivers.jpg';
import keys from '@art/leonida-keys.jpg';
import kalaga from '@art/mount-kalaga.jpg';
import online from '@art/online.jpg';
import gellhorn from '@art/port-gellhorn.jpg';
import sunset from '@art/sunset.jpg';
import vice from '@art/vice-city.jpg';
import photoAirboat from '@art/photo-airboat.jpg';
import photoAmbrosia from '@art/photo-ambrosia.jpg';
import photoFerris from '@art/photo-ferris.jpg';
import photoGator from '@art/photo-gator.jpg';
import photoGellhorn from '@art/photo-gellhorn.jpg';
import photoKalaga from '@art/photo-kalaga.jpg';
import photoKeys from '@art/photo-keys.jpg';
import photoLighthouse from '@art/photo-lighthouse.jpg';
import photoNeon from '@art/photo-neon.jpg';
import photoStorm from '@art/photo-storm.jpg';

export type SceneName = 'sunset' | 'online' | RegionId;
export const ART: Record<SceneName, string> = {
  sunset, online, 'vice-city': vice, 'leonida-keys': keys, grassrivers, 'mount-kalaga': kalaga, ambrosia, 'port-gellhorn': gellhorn,
};
/** Community photos: the photo-mode paintings (portrait) and the region scenes (landscape). */
export const PHOTO: Record<PhotoArt, string> = {
  'photo-storm': photoStorm, 'photo-neon': photoNeon, 'photo-ferris': photoFerris, 'photo-keys': photoKeys, 'photo-lighthouse': photoLighthouse,
  'photo-gator': photoGator, 'photo-airboat': photoAirboat, 'photo-kalaga': photoKalaga, 'photo-gellhorn': photoGellhorn, 'photo-ambrosia': photoAmbrosia,
  'vice-city': vice, 'leonida-keys': keys, grassrivers, 'mount-kalaga': kalaga, ambrosia, 'port-gellhorn': gellhorn,
};
export const photoRatio = (art: PhotoArt) => (art.startsWith('photo-') ? 0.8 : 1.5);

export const REGION_COLOR: Record<RegionId, string> = {
  'mount-kalaga': '#5FD3A0', ambrosia: '#FFAD36', 'port-gellhorn': '#9EC7FF', grassrivers: '#7BCF8E', 'vice-city': '#FF8FB8', 'leonida-keys': '#6FE0E0',
};

export const WHO_COLOR: Record<Protagonist, string> = { jason: '#FFAD36', lucia: '#FF8FB8', duo: '#FFFFFF' };
export const WHO_NAME: Record<Protagonist, string> = { jason: 'Jason', lucia: 'Lucia', duo: 'Jason & Lucia' };
export const TIER_COLOR: Record<TrophyTier, string> = { platinum: '#C9E7FF', gold: '#FFC94D', silver: '#D5D0DC', bronze: '#E09A6A' };
export const SPONSOR_COLOR: Record<string, [string, string]> = {
  'tropi-cola': ['#D81E5B', '#FFB547'], 'gator-energy': ['#14532D', '#7BEA5F'], 'palmera-bank': ['#134E6F', '#6FE0E0'],
};

export const NEWS_KIND: Record<NewsKind, { label: string; tint: string }> = {
  launch: { label: 'Lanzamiento', tint: '#FFAD36' }, patch: { label: 'Parche', tint: '#DCCFE3' }, guide: { label: 'Guía', tint: '#5FD3A0' },
  'known-issue': { label: 'Problema conocido', tint: '#FF8FB8' }, event: { label: 'Evento', tint: '#FFAD36' }, online: { label: 'Online', tint: '#FF8FB8' },
};
// Same covers as the mobile app: known stories pick a fitting scene; anything new falls back by kind.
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
export const newsArt = (n: NewsItem) => ART[BY_ID[n.id] ?? BY_KIND[n.kind]];
