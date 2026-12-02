// Mapa: Leonida with its six regions. Layers toggle the place types; tapping a region opens its page.
// Under the map, every region is a postcard with what is still left to find there.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Place, PlaceType, Region } from '@/api/types';
import { useT } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Body, display, Pill, Screen, SectionHead, Tap } from '@/ui/kit';
import { useLayout } from '@/ui/layout';
import { LeonidaMap } from '@/ui/LeonidaMap';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { color, font, PLACE_COLOR, radius } from '@/ui/theme';

const LAYERS: { id: PlaceType; label: string }[] = [
  { id: 'shop', label: 'Tiendas' }, { id: 'safehouse', label: 'Escondites' }, { id: 'landmark', label: 'Lugares' }, { id: 'service', label: 'Servicios' },
];

export default function MapScreen() {
  const t = useT();
  const { wide } = useLayout();
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const [layers, setLayers] = useState<PlaceType[]>(['shop', 'safehouse', 'landmark', 'service']);
  const toggle = (id: PlaceType) => setLayers((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const open = (id: string) => router.push(`/mapa/${id}`);
  const left = regions.reduce((s, r) => s + (r.left ?? 0), 0);

  return (
    <Screen title="Leonida">
      <Text style={st.sub}>{t('{a} regiones', { a: regions.length })} · {t('{a} lugares', { a: places.length })} · {t('Faltan {a}', { a: left })}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {LAYERS.map((l) => {
          const on = layers.includes(l.id);
          const n = places.filter((p) => p.type === l.id).length;
          return (
            <Pressable key={l.id} onPress={() => toggle(l.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }} style={[st.layer, on && st.layerOn]}>
              <View style={[st.dot, { backgroundColor: on ? PLACE_COLOR[l.id] : 'transparent', borderColor: PLACE_COLOR[l.id] }]} />
              <Text style={[st.layerText, on && { color: color.text }]}>{t(l.label)}</Text>
              <Text style={st.layerCount}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <Reveal>
        <View style={st.mapCard}>
          <LeonidaMap regions={regions} places={places} layers={layers} onRegion={open} height={wide ? 760 : 500} />
        </View>
      </Reveal>
      <Body muted style={{ fontSize: 12, textAlign: 'center' }}>{t('Toca una región para ver qué te falta ahí.')}</Body>
      <Body muted style={{ fontSize: 12, textAlign: 'center' }}>{t('Leonida tiene cinco condados: Mariana, Vice-Dale, Kelly, Leonard y Lummox. El mapa es la Florida real rehecha como isla, con el acomodo del juego: el Panhandle envuelve el noroeste como costa de Port Gellhorn, el lago queda al noreste, Vice City al este y los Cayos terminan en una isla al suroeste. Las ubicaciones son aproximadas.')}</Body>

      <SectionHead title={t('Regiones')} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {regions.map((r, i) => (
          <Reveal key={r.id} delay={80 + i * 60} style={{ width: wide ? '31.8%' : '48.5%' }}>
            <Tap onPress={() => open(r.id)} label={r.name}>
              <View style={{ height: 170 }}>
                <Scene name={REGION_SCENE[r.id]} height={170} />
                <View style={st.bottom}>
                  <Text style={[display.card, { fontSize: 19, lineHeight: 21 }]} numberOfLines={1}>{r.name}</Text>
                  <Text style={st.kind} numberOfLines={1}>{t(r.kind)} · {r.county}</Text>
                  <View style={{ marginTop: 6 }}>
                    {r.left ? <Pill tone="amber">{t('Faltan {a}', { a: r.left })}</Pill> : <Pill tone="green">{t('Completa')}</Pill>}
                  </View>
                </View>
              </View>
            </Tap>
          </Reveal>
        ))}
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  sub: { fontFamily: font.bold, fontSize: 13, color: color.textMuted, marginTop: -6 },
  layer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, height: 34, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  layerOn: { backgroundColor: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.3)' },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  layerText: { fontFamily: font.extrabold, fontSize: 12.5, color: color.textSubtle },
  layerCount: { fontFamily: font.bold, fontSize: 11, color: color.textSubtle },
  mapCard: { borderRadius: 24, overflow: 'hidden', backgroundColor: '#1B3550', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  bottom: { position: 'absolute', left: 12, right: 12, bottom: 12 },
  kind: { fontFamily: font.bold, fontSize: 11.5, color: color.textMuted, marginTop: 1 },
});
