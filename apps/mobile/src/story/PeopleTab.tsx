// Jason vs Lucia: the game's character systems (Health, Stamina, Focus and the five-level criminal profile)
// side by side, their numbers, the family savings, their confirmed backstories and Rockstar's official cast.
// The systems are real; each protagonist's values are the demo player's.
import { StyleSheet, Text, View } from 'react-native';
import type { Character, CriminalProfile, Mission, Player } from '@/api/types';
import { money } from '@/lib/format';
import { useT } from '@/lib/lang';
import { CountUp, Reveal } from '@/ui/fx';
import { SectionHead } from '@/ui/kit';
import { color, font } from '@/ui/theme';
import { JASON, LUCIA, st as bits } from './bits';

const PROFILES: { id: CriminalProfile; label: string }[] = [
  { id: 'professional', label: 'Profesional' }, { id: 'hardened', label: 'Curtido' }, { id: 'violent', label: 'Violento' },
  { id: 'psycho', label: 'Psicópata' }, { id: 'irredeemable', label: 'Irredimible' },
];

export function PeopleTab({ player: p, missions, characters }: { player: Player; missions: Mission[]; characters: Character[] }) {
  const t = useT();
  const { jason: j, lucia: l } = p.stats;
  const led = (who: 'jason' | 'lucia') => missions.filter((m) => m.status === 'done' && m.who === who).length;
  const bios = characters.filter((c) => c.protagonist);
  const cast = characters.filter((c) => !c.protagonist);
  const rows: [string, number | string, number | string][] = [
    [t('Dinero'), money(p.money.jason), money(p.money.lucia)],
    [t('Misiones como protagonista'), led('jason'), led('lucia')],
    [t('Distancia'), `${j.distanceKm} km`, `${l.distanceKm} km`],
    [t('Estrellas máx.'), j.wantedMaxStars, l.wantedMaxStars],
    [t('Veces buscado'), j.timesWanted, l.timesWanted],
    [t('Tiros a la cabeza'), j.headshots, l.headshots],
    [t('Vehículos robados'), j.vehiclesStolen, l.vehiclesStolen],
  ];

  return (
    <View style={{ gap: 12 }}>
      <Reveal>
        <View style={bits.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={[st.name, { color: JASON }]}>Jason</Text>
            <Text style={[st.name, { color: LUCIA }]}>Lucia</Text>
          </View>
          <Duel label={t('Salud')} a={j.health} b={l.health} />
          <Duel label={t('Resistencia')} a={j.stamina} b={l.stamina} />
          <Duel label={t('Focus')} a={j.focus} b={l.focus} />
          <Text style={bits.note}>{t('Las pesas suben la Salud, el cardio la Resistencia y las actividades tranquilas el Focus. Salud y Resistencia bajan si no entrenas; el Focus es permanente.')}</Text>
        </View>
      </Reveal>

      <Reveal delay={80}>
        <View style={bits.card}>
          <Text style={bits.overline}>{t('Perfil criminal')}</Text>
          <ProfileScale who="Jason" tint={JASON} level={j.profile} />
          <ProfileScale who="Lucia" tint={LUCIA} level={l.profile} />
          <Text style={bits.note}>{t('Cinco niveles por personaje. Irredimible es permanente.')}</Text>
        </View>
      </Reveal>

      <Reveal delay={140}>
        <View style={[bits.card, { gap: 0, paddingVertical: 6 }]}>
          {rows.map(([label, a, b], i) => (
            <View key={label} style={[st.row, i > 0 && st.divider]}>
              <Text style={[st.cell, { color: JASON }]}>{a}</Text>
              <Text style={st.rowLabel} numberOfLines={1}>{label}</Text>
              <Text style={[st.cell, { color: LUCIA, textAlign: 'right' }]}>{b}</Text>
            </View>
          ))}
        </View>
      </Reveal>

      <Reveal delay={180}>
        <View style={[bits.card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={bits.overline}>{t('Ahorro familiar')}</Text>
            <Text style={bits.note}>{t('Lo comparten los dos. Algunas misiones lo piden para avanzar.')}</Text>
          </View>
          <CountUp value={p.familySavings} format={money} style={st.savings} />
        </View>
      </Reveal>

      <SectionHead title={t('Quiénes son')} />
      {bios.map((c, i) => (
        <Reveal key={c.id} delay={220 + i * 60}>
          <View style={[bits.card, { borderColor: `${c.id === 'jason' ? JASON : LUCIA}55` }]}>
            <Text style={[st.bioName, { color: c.id === 'jason' ? JASON : LUCIA }]}>{c.name}</Text>
            <Text style={st.bio}>{t(c.blurb)}</Text>
          </View>
        </Reveal>
      ))}

      <SectionHead title={t('Reparto')} />
      <View style={{ gap: 8 }}>
        {cast.map((c, i) => (
          <Reveal key={c.id} delay={300 + i * 40}>
            <View style={st.castRow}>
              <View style={st.avatar}><Text style={st.avatarText}>{c.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</Text></View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={bits.rowTitle}>{c.name}</Text>
                <Text style={[bits.small, { color: color.primary }]}>{t(c.role)}</Text>
                <Text style={bits.note}>{t(c.blurb)}</Text>
              </View>
            </View>
          </Reveal>
        ))}
      </View>
      <Text style={bits.note}>{t('Elenco oficial de Rockstar. Los valores de cada protagonista son los de tu partida.')}</Text>
    </View>
  );
}

/** Two bars that grow from the middle: Jason to the left, Lucia to the right. */
function Duel({ label, a, b }: { label: string; a: number; b: number }) {
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[bits.num, { color: JASON }]}>{a}</Text>
        <Text style={bits.overline}>{label}</Text>
        <Text style={[bits.num, { color: LUCIA }]}>{b}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <View style={st.track}><View style={[st.fill, { width: `${a}%`, backgroundColor: JASON, alignSelf: 'flex-end' }]} /></View>
        <View style={st.track}><View style={[st.fill, { width: `${b}%`, backgroundColor: LUCIA }]} /></View>
      </View>
    </View>
  );
}

function ProfileScale({ who, tint, level }: { who: string; tint: string; level: CriminalProfile }) {
  const t = useT();
  const at = PROFILES.findIndex((x) => x.id === level);
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[bits.rowTitle, { color: tint }]}>{who}</Text>
        <Text style={[bits.rowTitle, { color: tint }]}>{t(PROFILES[at].label)}</Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`${who}: ${t(PROFILES[at].label)}`}>
        {PROFILES.map((x, i) => (
          <View key={x.id} style={[st.step, { backgroundColor: i <= at ? tint : 'rgba(255,255,255,0.12)', opacity: i <= at ? 0.35 + (0.65 * (i + 1)) / (at + 1) : 1 }]} />
        ))}
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  name: { fontFamily: font.blackItalic, fontSize: 22, letterSpacing: -0.4 },
  track: { flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },
  step: { flex: 1, height: 8, borderRadius: 4 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  cell: { width: 84, fontFamily: font.black, fontSize: 15, fontVariant: ['tabular-nums'] },
  rowLabel: { flex: 1, textAlign: 'center', fontFamily: font.bold, fontSize: 11, letterSpacing: 0.4, textTransform: 'uppercase', color: color.textSubtle },
  savings: { fontFamily: font.blackItalic, fontSize: 28, letterSpacing: -0.8, color: color.success, fontVariant: ['tabular-nums'] },
  bioName: { fontFamily: font.blackItalic, fontSize: 20, letterSpacing: -0.3 },
  bio: { fontFamily: font.medium, fontSize: 14, lineHeight: 21, color: color.textMuted },
  castRow: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,173,54,0.16)', borderWidth: 1.5, borderColor: 'rgba(255,173,54,0.5)' },
  avatarText: { fontFamily: font.blackItalic, fontSize: 15, color: color.primary },
});
