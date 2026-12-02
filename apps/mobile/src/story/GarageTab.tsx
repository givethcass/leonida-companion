// Garage and properties: the player's cars (only names Rockstar has confirmed), the Ultimate-only
// Cheetah '95, Jason's house, the Ocean Beach safehouse and the 8 garages of the Little Boxes trophy.
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import type { GarageEntry, Place, Property, Region, Trophy, Vehicle } from '@/api/types';
import { useLang } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Pill, Progress, SectionHead } from '@/ui/kit';
import { color, font, REGION_COLOR } from '@/ui/theme';
import { Medal, shortDate, st as bits, WHO_COLOR, WHO_NAME } from './bits';

const SWATCH: Record<string, string> = { 'Rosa atardecer': '#FF8FB8', Turquesa: '#3FD0C9', 'Blanco perla': '#F3EEF5', 'Negro mate': '#26202B', 'Naranja mango': '#FF9A3D' };

interface Props { garage: GarageEntry[]; vehicles: Vehicle[]; properties: Property[]; places: Place[]; regions: Region[]; trophies: Trophy[] }

export function GarageTab({ garage, vehicles, properties, places, regions, trophies }: Props) {
  const { t, lang } = useLang();
  const vehicle = (id: string) => vehicles.find((v) => v.id === id)!;
  const ultimate = vehicles.filter((v) => v.edition === 'ultimate');
  const homes = properties.filter((p) => p.kind !== 'garage');
  const garages = properties.filter((p) => p.kind === 'garage');
  const ownedGarages = garages.filter((g) => g.owned).length;
  const littleBoxes = trophies.find((x) => x.id === 'little-boxes')!;
  const regionName = (id: string) => regions.find((r) => r.id === id)!.name;

  return (
    <View style={{ gap: 12 }}>
      {garage.map((g, i) => {
        const v = vehicle(g.vehicleId);
        const paint = SWATCH[g.color] ?? color.primary;
        return (
          <Reveal key={g.vehicleId} delay={i * 60}>
            <View style={[bits.card, { padding: 0, overflow: 'hidden' }]}>
              <View style={[st.stage, { backgroundColor: `${paint}22` }]}>
                <CarArt paint={paint} />
                {g.favorite && <View style={st.fav}><Pill tone="amber">{t('Favorito')}</Pill></View>}
              </View>
              <View style={{ padding: 14, gap: 8 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
                  <View style={{ flex: 1 }}>
                    {v.make && <Text style={bits.overline}>{v.make}</Text>}
                    <Text style={st.model}>{v.model}</Text>
                  </View>
                  <Pill tone="glass">{t(v.class)}</Pill>
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                  <View style={[st.owner, { borderColor: WHO_COLOR[g.owner] }]}><Text style={[st.ownerText, { color: WHO_COLOR[g.owner] }]}>{WHO_NAME[g.owner]}</Text></View>
                  <View style={[st.chip]}><View style={[st.swatch, { backgroundColor: paint }]} /><Text style={bits.small}>{t(g.color)}</Text></View>
                  {g.mods.map((m) => <View key={m} style={st.chip}><Text style={bits.small}>{t(m)}</Text></View>)}
                </View>
                <Text style={bits.small}>{t('Guardado en {a}', { a: t(places.find((p) => p.id === g.storedAt)!.name) })} · {shortDate(g.acquiredAt, lang)}</Text>
              </View>
            </View>
          </Reveal>
        );
      })}
      {ultimate.map((v) => (
        <View key={v.id} style={[st.locked]}>
          <Icon name="lock" size={18} color={color.textSubtle} />
          <View style={{ flex: 1 }}>
            <Text style={bits.rowTitle}>{v.make} {v.model}</Text>
            <Text style={bits.small}>{t('Viene con la edición Ultimate. Tu partida es Estándar.')}</Text>
          </View>
        </View>
      ))}

      <SectionHead title={t('Propiedades')} />
      {homes.map((p) => (
        <View key={p.id} style={[st.home, { borderColor: `${REGION_COLOR[p.region]}66` }]}>
          <View style={[st.homeIcon, { backgroundColor: `${REGION_COLOR[p.region]}22` }]}><Icon name="home" size={20} color={REGION_COLOR[p.region]} /></View>
          <View style={{ flex: 1 }}>
            <Text style={bits.rowTitle}>{t(p.name)}</Text>
            <Text style={bits.small}>{regionName(p.region)} · {t(p.kind === 'home' ? 'Casa' : 'Escondite')}</Text>
          </View>
          {p.owned && <Pill tone="green">{t('Tuya')}</Pill>}
        </View>
      ))}

      <View style={bits.card}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Medal tier={littleBoxes.tier} earned={Boolean(littleBoxes.earnedAt)} size={40} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={bits.rowTitle}>{t('Garajes: {a} de {b}', { a: ownedGarages, b: garages.length })}</Text>
            <Progress value={ownedGarages / garages.length} height={5} />
            <Text style={bits.small}>{t('Compra los 8 para el trofeo Little Boxes.')}</Text>
          </View>
        </View>
        <View style={st.grid}>
          {garages.map((g) => (
            <View key={g.id} style={[st.slot, g.owned ? { backgroundColor: `${REGION_COLOR[g.region]}26`, borderColor: REGION_COLOR[g.region] } : null]}>
              <Icon name={g.owned ? 'car' : 'lock'} size={18} color={g.owned ? REGION_COLOR[g.region] : color.textSubtle} />
              <Text style={[st.slotName, !g.owned && { color: color.textSubtle }]} numberOfLines={1}>{t(g.name)}</Text>
              <Text style={st.slotRegion} numberOfLines={1}>{regionName(g.region)}</Text>
            </View>
          ))}
        </View>
        <Text style={bits.note}>{t('Las ubicaciones de los garajes son ilustrativas.')}</Text>
      </View>
    </View>
  );
}

/** A side view of a generic sports car, drawn in code and painted in the car's color. */
function CarArt({ paint }: { paint: string }) {
  return (
    <Svg width="100%" height={110} viewBox="0 0 320 110">
      <Path d="M20 90 Q160 70 300 90" stroke="rgba(255,255,255,0.12)" strokeWidth={10} fill="none" strokeLinecap="round" />
      <Path d="M36 78 L52 60 Q72 54 104 52 L132 34 Q150 28 186 28 L214 30 Q236 34 252 52 L282 58 Q296 62 294 76 L292 80 L38 82 Z" fill={paint} stroke="rgba(0,0,0,0.35)" strokeWidth={2} />
      <Path d="M140 38 Q152 34 182 34 L206 36 Q222 40 236 52 L124 53 Z" fill="rgba(26,18,32,0.75)" />
      <Path d="M52 64 L120 60" stroke="rgba(255,255,255,0.45)" strokeWidth={3} strokeLinecap="round" />
      <Circle cx={92} cy={82} r={17} fill="#141018" /><Circle cx={92} cy={82} r={8} fill="#8C8496" />
      <Circle cx={240} cy={82} r={17} fill="#141018" /><Circle cx={240} cy={82} r={8} fill="#8C8496" />
      <Path d="M286 64 L294 66" stroke="#FFE7A8" strokeWidth={4} strokeLinecap="round" />
    </Svg>
  );
}

const st = StyleSheet.create({
  stage: { height: 120, alignItems: 'center', justifyContent: 'flex-end', paddingHorizontal: 18 },
  fav: { position: 'absolute', top: 10, left: 12 },
  model: { fontFamily: font.blackItalic, fontSize: 24, letterSpacing: -0.6, color: color.text },
  owner: { borderWidth: 1.5, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  ownerText: { fontFamily: font.extrabold, fontSize: 11 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: 'rgba(255,255,255,0.07)' },
  swatch: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)' },
  locked: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, borderWidth: 1, borderStyle: 'dashed', borderColor: 'rgba(255,255,255,0.22)' },
  home: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 18, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.05)' },
  homeIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: { width: '23.4%', minWidth: 68, flexGrow: 1, alignItems: 'center', gap: 3, paddingVertical: 10, paddingHorizontal: 4, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.03)' },
  slotName: { fontFamily: font.extrabold, fontSize: 12, color: color.text },
  slotRegion: { fontFamily: font.semibold, fontSize: 10, color: color.textSubtle },
});
