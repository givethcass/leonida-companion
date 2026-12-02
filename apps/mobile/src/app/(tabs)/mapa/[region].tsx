// Ficha de región: the region's scene edge to edge, collectibles found per kind, story progress there,
// the region up close on the map and its places.
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Place, Region, RegionDetail } from '@/api/types';
import { useT } from '@/lib/lang';
import { CountUp, Reveal, Ring } from '@/ui/fx';
import { Body, Card, display, Hero, Overline, Progress, Row, Screen, SectionHead, Strong } from '@/ui/kit';
import { useLayout } from '@/ui/layout';
import { LeonidaMap } from '@/ui/LeonidaMap';
import { REGION_SCENE } from '@/ui/Scene';
import { color, font, PLACE_COLOR, REGION_COLOR } from '@/ui/theme';

const TYPE_LABEL: Record<string, string> = { shop: 'Tiendas', safehouse: 'Escondites', landmark: 'Lugares', service: 'Servicios' };

export default function RegionScreen() {
  const { region: id } = useLocalSearchParams<{ region: string }>();
  const t = useT();
  const { wide } = useLayout();
  const d = api.find<RegionDetail>(`/map/regions/${id}`);
  if (!d) return <Screen back><Card><Body>{t('No encontramos esa región.')}</Body></Card></Screen>;
  const regions = api.get<Region[]>('/map/regions');
  const places = api.get<Place[]>('/map/places');
  const found = d.collectibles.reduce((s, c) => s + c.found, 0);
  const total = d.collectibles.reduce((s, c) => s + c.total, 0);
  const tint = REGION_COLOR[d.region.id];

  const hero = (
    <Hero scene={REGION_SCENE[d.region.id]} height={420}>
      <Reveal delay={60}><Overline style={{ color: tint }}>{t(d.region.kind)} · {t('Condado de {a}', { a: d.region.county })}</Overline></Reveal>
      <Reveal delay={140}><Text style={display.hero} accessibilityRole="header">{d.region.name}</Text></Reveal>
      <Reveal delay={220}><Body style={{ color: color.textMuted }}>{t(d.region.blurb)}</Body></Reveal>
    </Hero>
  );

  return (
    <Screen back hero={hero}>
      <Reveal delay={280}>
        <View style={st.summary}>
          <Ring value={total ? found / total : 0} size={96} stroke={9} label={t('Encontrado')} />
          <View style={{ flex: 1, gap: 10 }}>
            <View style={st.kpi}>
              <CountUp value={d.missions.done} format={(n) => `${Math.round(n)}/${d.missions.total}`} style={st.kpiValue} />
              <Text style={st.kpiLabel}>{t('Misiones')}</Text>
            </View>
            <View style={st.kpi}>
              <CountUp value={d.hours} format={(n) => t('{a} h', { a: n.toFixed(1) })} style={st.kpiValue} />
              <Text style={st.kpiLabel}>{t('Tiempo de juego')}</Text>
            </View>
          </View>
        </View>
      </Reveal>

      <Reveal delay={360} style={{ gap: 10 }}>
        <SectionHead title={t('Coleccionables')} />
        <Card style={{ gap: 14 }}>
          <Body muted style={{ fontSize: 12 }}>{t('Los totales son los del juego; el reparto por región es una estimación de la app.')}</Body>
          {d.collectibles.map((c) => {
            const complete = c.found === c.total;
            return (
              <View key={c.id} style={{ gap: 6 }}>
                <Row>
                  <Strong>{t(c.name)}</Strong>
                  <Text style={[st.count, complete && { color: color.success }]}>{c.found}/{c.total}</Text>
                </Row>
                <Progress value={c.total ? c.found / c.total : 0} tint={complete ? color.success : undefined} height={8} />
              </View>
            );
          })}
        </Card>
      </Reveal>

      <Reveal delay={420} style={{ gap: 10 }}>
        <SectionHead title={t('En el mapa')} />
        <View style={[st.map, { borderColor: `${tint}66` }]}>
          <LeonidaMap regions={regions} places={places} focus={d.region.id} height={wide ? 380 : 300} />
        </View>
      </Reveal>

      <Reveal delay={480} style={{ gap: 10 }}>
        <SectionHead title={t('Lugares en {a}', { a: d.region.name })} />
        <Card style={{ padding: 6, gap: 0 }}>
          {d.places.map((p, i) => (
            <View key={p.id} style={[st.place, i > 0 && st.divider]}>
              <View style={[st.placeDot, { backgroundColor: `${PLACE_COLOR[p.type]}33` }]}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PLACE_COLOR[p.type] }} />
              </View>
              <View style={{ flex: 1 }}>
                <Strong>{t(p.name)}</Strong>
                <Body muted style={{ fontSize: 12 }}>{t(TYPE_LABEL[p.type])}</Body>
              </View>
            </View>
          ))}
        </Card>
      </Reveal>
    </Screen>
  );
}

const st = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.09)' },
  kpi: { gap: 1 },
  kpiValue: { fontFamily: font.blackItalic, fontSize: 26, letterSpacing: -0.8, color: color.text, fontVariant: ['tabular-nums'] },
  kpiLabel: { fontFamily: font.bold, fontSize: 10.5, letterSpacing: 0.6, textTransform: 'uppercase', color: color.textSubtle },
  count: { fontFamily: font.black, fontSize: 15, color: color.text, fontVariant: ['tabular-nums'] },
  map: { borderRadius: 20, overflow: 'hidden', borderWidth: 1.5 },
  place: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10 },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  placeDot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
});
