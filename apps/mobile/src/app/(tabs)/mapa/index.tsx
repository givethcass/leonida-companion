// Mapa: Leonida with its six regions. Layers toggle the place types; tapping a region opens its page.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Place, PlaceType, Region } from '@/api/types';
import { useT } from '@/lib/lang';
import { Body, Card, Overline, Row, Screen, Strong } from '@/ui/kit';
import { LeonidaMap } from '@/ui/LeonidaMap';
import { color, font, PLACE_COLOR, radius, REGION_COLOR } from '@/ui/theme';

const LAYERS: { id: PlaceType; label: string }[] = [
  { id: 'shop', label: 'Tiendas' }, { id: 'safehouse', label: 'Escondites' }, { id: 'landmark', label: 'Lugares' }, { id: 'service', label: 'Servicios' },
];

export default function MapScreen() {
  const t = useT();
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const [layers, setLayers] = useState<PlaceType[]>(['shop', 'safehouse', 'landmark', 'service']);
  const toggle = (id: PlaceType) => setLayers((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const open = (id: string) => router.push(`/mapa/${id}`);

  return (
    <Screen title="Leonida">
      <Overline>{t('Capas')}</Overline>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {LAYERS.map((l) => {
          const on = layers.includes(l.id);
          const n = places.filter((p) => p.type === l.id).length;
          return (
            <Pressable key={l.id} onPress={() => toggle(l.id)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: on ? color.text : 'rgba(255,255,255,0.1)' }}>
              <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: PLACE_COLOR[l.id], borderWidth: on ? 1 : 0, borderColor: color.bg }} />
              <Text style={{ fontFamily: font.bold, fontSize: 12, color: on ? color.bg : color.textMuted }}>{t(l.label)} · {n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: '#2D5B78' }}>
        <LeonidaMap regions={regions} places={places} layers={layers} onRegion={open} />
      </View>
      <Body muted style={{ fontSize: 12 }}>{t('Toca una región para ver qué te falta ahí.')}</Body>
      {regions.map((r) => (
        <Card key={r.id} onPress={() => open(r.id)} label={r.name}>
          <Row>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: REGION_COLOR[r.id] }} />
              <View style={{ flex: 1 }}>
                <Strong>{r.name}</Strong>
                <Body muted style={{ fontSize: 12 }}>{t(r.kind)}</Body>
              </View>
            </View>
            <Body muted style={{ fontSize: 12 }}>{t('{a} coleccionables', { a: r.left ?? 0 })} ›</Body>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
