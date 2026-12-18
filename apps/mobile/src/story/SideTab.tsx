// Side missions: the 8 Strangers & Freaks lines the trophy asks for, then the lines with a trophy of
// their own. Lines, contacts and counts are the game's; what the player has done is the demo's.
import { StyleSheet, Text, View } from 'react-native';
import type { SideLine, Trophy } from '@/api/types';
import { useT } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Pill, Progress, SectionHead } from '@/ui/kit';
import { color, font } from '@/ui/theme';
import { Medal, st as bits, WHO_NAME } from './bits';

export function SideTab({ lines, trophies }: { lines: SideLine[]; trophies: Trophy[] }) {
  const t = useT();
  const sf = lines.filter((l) => l.sf);
  const others = lines.filter((l) => !l.sf);
  const sfDone = sf.filter((l) => l.status === 'done').length;
  const sfTrophy = trophies.find((x) => x.id === 'strangers-freaks')!;
  const trophy = (id?: string) => trophies.find((x) => x.id === id);

  return (
    <View style={{ gap: 12 }}>
      <Reveal>
        <View style={[bits.card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
          <Medal tier={sfTrophy.tier} earned={Boolean(sfTrophy.earnedAt)} size={52} />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={bits.overline}>{t('Trofeo de plata')}</Text>
            <Text style={st.big}>Strangers & Freaks</Text>
            <Progress value={sfDone / sf.length} height={6} />
            <Text style={bits.small}>{t('{a} de {b} líneas terminadas', { a: sfDone, b: sf.length })}</Text>
          </View>
        </View>
      </Reveal>

      <View style={{ gap: 8 }}>
        {sf.map((l, i) => <Reveal key={l.id} delay={60 + i * 40}><LineRow line={l} /></Reveal>)}
      </View>

      <SectionHead title={t('Con trofeo propio')} />
      <View style={{ gap: 8 }}>
        {others.map((l, i) => <Reveal key={l.id} delay={80 + i * 40}><LineRow line={l} trophy={trophy(l.trophy)} /></Reveal>)}
      </View>
      <Text style={bits.note}>
        {t('Hay unas 67 misiones secundarias con 22 personajes. Se pueden perder las dos de Shirley (solo capítulo 1), Race Against Yago y la llamada de Shayna; ninguna cuenta para trofeos ni para el 100%.')}
      </Text>
    </View>
  );
}

function LineRow({ line: l, trophy }: { line: SideLine; trophy?: Trophy }) {
  const t = useT();
  const done = l.status === 'done';
  return (
    <View style={[st.row, l.status === 'locked' && { opacity: 0.55 }]}>
      <View style={[st.dot, done && st.dotDone]}>{done ? <Text style={st.check}>✓</Text> : <Text style={st.initial}>{l.contact[0]}</Text>}</View>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={bits.rowTitle}>{l.contact}</Text>
        <Text style={bits.note}>{t(l.about)}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {l.from != null && <Pill>{l.from === 0 ? t('Cualquier momento') : t('Desde cap. {a}', { a: l.from })}</Pill>}
          {l.only && <Pill tone="glass">{t('Solo {a}', { a: WHO_NAME[l.only] })}</Pill>}
          {trophy && <Pill tone={trophy.earnedAt ? 'green' : 'default'}>{trophy.name}</Pill>}
        </View>
        {l.missions != null && <Progress value={(l.done ?? 0) / l.missions} height={4} tint={done ? color.success : undefined} />}
      </View>
      <Text style={[bits.num, done && { color: color.success }]}>{l.missions != null ? `${l.done}/${l.missions}` : done ? t('Hecho') : ''}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  big: { fontFamily: font.blackItalic, fontSize: 22, letterSpacing: -0.4, color: color.text },
  row: { flexDirection: 'row', gap: 12, padding: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  dot: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)' },
  dotDone: { backgroundColor: 'rgba(95,211,160,0.2)', borderColor: color.success },
  check: { fontFamily: font.black, fontSize: 15, color: color.success },
  initial: { fontFamily: font.blackItalic, fontSize: 15, color: color.textMuted },
});
