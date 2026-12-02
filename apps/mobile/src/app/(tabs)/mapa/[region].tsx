// Ficha de región: the region up close, collectibles found per kind, story progress there and its places.
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Place, Region, RegionDetail } from '@/api/types';
import { useT } from '@/lib/lang';
import { Body, Card, Overline, Progress, Row, Screen, Section, Stat, Strong } from '@/ui/kit';
import { LeonidaMap } from '@/ui/LeonidaMap';
import { color, PLACE_COLOR, radius, type } from '@/ui/theme';

const TYPE_LABEL: Record<string, string> = { shop: 'Tiendas', safehouse: 'Escondites', landmark: 'Lugares', service: 'Servicios' };

export default function RegionScreen() {
  const { region: id } = useLocalSearchParams<{ region: string }>();
  const t = useT();
  const d = api.find<RegionDetail>(`/map/regions/${id}`);
  if (!d) return <Screen back><Card><Body>{t('No encontramos esa región.')}</Body></Card></Screen>;
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const found = d.collectibles.reduce((s, c) => s + c.found, 0);
  const total = d.collectibles.reduce((s, c) => s + c.total, 0);

  return (
    <Screen back>
      <View>
        <Overline>{t(d.region.kind)}</Overline>
        <Text style={type.display} accessibilityRole="header">{d.region.name}</Text>
        <Body muted>{t(d.region.blurb)}</Body>
      </View>
      <View style={{ borderRadius: radius.lg, overflow: 'hidden' }}>
        <LeonidaMap regions={regions} places={places} focus={d.region.id} height={190} />
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat label={t('Misiones')} value={`${d.missions.done}/${d.missions.total}`} />
        <Stat label={t('Tiempo de juego')} value={t('{a} h', { a: d.hours })} />
      </View>
      <Card>
        <Row><Overline>{t('Progreso en la región')}</Overline><Strong>{found}/{total}</Strong></Row>
        <Progress value={total ? found / total : 0} />
        {d.collectibles.map((c) => (
          <Row key={c.id}><Body muted>{t(c.name)}</Body><Strong style={{ color: c.found === c.total ? color.success : color.text }}>{c.found}/{c.total}</Strong></Row>
        ))}
      </Card>
      <Section>{t('Lugares en {a}', { a: d.region.name })}</Section>
      {d.places.map((p) => (
        <Card key={p.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: PLACE_COLOR[p.type] }} />
            <View style={{ flex: 1 }}>
              <Strong>{p.name}</Strong>
              <Body muted style={{ fontSize: 12 }}>{t(TYPE_LABEL[p.type])}</Body>
            </View>
          </View>
        </Card>
      ))}
    </Screen>
  );
}
