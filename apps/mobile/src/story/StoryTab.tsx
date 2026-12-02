// The story: the five real chapters as a timeline. Each opens into its missions, in order, with who plays
// them and the big heists marked. Behind the spoiler shield, anything the player hasn't reached stays hidden.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Chapter, Mission, Trophy } from '@/api/types';
import { useLang } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Pill, Progress } from '@/ui/kit';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { color, font } from '@/ui/theme';
import { Masked, Medal, shortDate, st as bits, WHO_NAME, WhoBadge } from './bits';

export function StoryTab({ chapters, missions, trophies, shield }: { chapters: Chapter[]; missions: Mission[]; trophies: Trophy[]; shield: boolean }) {
  const { t } = useLang();
  const currentChapter = missions.find((m) => m.status === 'current')?.chapter ?? 0;
  const [open, setOpen] = useState<Set<number>>(() => new Set([currentChapter]));
  const toggle = (n: number) => setOpen((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x; });

  return (
    <View style={{ gap: 4 }}>
      {chapters.map((c, i) => {
        const ms = missions.filter((m) => m.chapter === c.n);
        const done = ms.filter((m) => m.status === 'done').length;
        const current = c.n === currentChapter;
        const complete = done === ms.length;
        const locked = !current && done === 0;
        const hidden = locked && shield;
        const expanded = open.has(c.n);
        const trophy = trophies.find((x) => x.id === c.trophy)!;
        return (
          <Reveal key={c.n} delay={40 + i * 50}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ width: 28, alignItems: 'center' }}>
                <View style={[st.node, complete && st.nodeDone, current && st.nodeNow]}>
                  {complete ? <Icon name="check" size={14} color={color.onAction} /> : <Text style={[st.nodeText, current && { color: color.onHighlight }]}>{c.n}</Text>}
                </View>
                {i < chapters.length - 1 && <View style={[st.rail, { backgroundColor: complete ? color.primary : 'rgba(255,255,255,0.14)' }]} />}
              </View>
              <View style={[st.chapter, current && st.chapterNow]}>
                <Pressable onPress={() => toggle(c.n)} accessibilityRole="button" accessibilityState={{ expanded }} style={st.head}>
                  <Scene name={REGION_SCENE[c.region]} height={72} radius={14} fade={false} style={{ width: 72, opacity: hidden ? 0.45 : 1 }} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={bits.overline}>{t('Capítulo {a}', { a: c.n })} · {t('{a} misiones', { a: c.missions })}</Text>
                    <Text style={[st.title, hidden && { color: color.textMuted }]} numberOfLines={2}>{c.title}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {current ? <Pill tone="pink">{t('En curso')}</Pill> : complete ? <Pill tone="green">{t('Completo')}</Pill> : <Pill>{t('Bloqueado')}</Pill>}
                      <Text style={bits.small}>{done}/{ms.length}</Text>
                    </View>
                  </View>
                  <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}><Icon name="chev" size={18} color={color.textSubtle} /></View>
                </Pressable>
                <Progress value={done / ms.length} height={4} tint={complete ? color.success : undefined} />
                {expanded && (
                  <View style={{ gap: 10, marginTop: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <WhoBadge who={c.focus} size={20} />
                      <Text style={[bits.note, { flex: 1 }]}>{hidden ? t('El resumen se revela cuando llegues a este capítulo.') : t(c.summary)}</Text>
                    </View>
                    <View>
                      {ms.map((m) => <MissionRow key={m.id} m={m} hidden={shield && m.status === 'locked'} />)}
                    </View>
                    <View style={st.trophyRow}>
                      <Medal tier={trophy.tier} earned={Boolean(trophy.earnedAt)} size={34} />
                      <View style={{ flex: 1 }}>
                        <Text style={bits.overline}>{t('Trofeo del capítulo')}</Text>
                        <Text style={bits.rowTitle}>{trophy.name}</Text>
                      </View>
                      <Text style={[bits.small, trophy.earnedAt && { color: color.success }]}>{trophy.earnedAt ? t('Ganado') : t('Pendiente')}</Text>
                    </View>
                  </View>
                )}
              </View>
            </View>
          </Reveal>
        );
      })}
      <Text style={[bits.note, { marginTop: 4 }]}>{t('Las misiones no se pueden repetir. Algunas piden ahorro familiar: por ejemplo, $15,000 antes de ir a Vice City.')}</Text>
    </View>
  );
}

function MissionRow({ m, hidden }: { m: Mission; hidden: boolean }) {
  const { t, lang } = useLang();
  const now = m.status === 'current';
  return (
    <View style={[st.mission, now && st.missionNow]} accessibilityLabel={hidden ? t('Misión oculta') : `${m.order}. ${m.title}, ${WHO_NAME[m.who]}`}>
      <Text style={[st.order, m.status === 'done' && { color: color.success }]}>{m.order}</Text>
      <View style={{ flex: 1, gap: 2 }}>
        {hidden ? <Masked width={90 + ((m.order * 37) % 70)} /> : <Text style={[st.mTitle, m.status === 'locked' && { color: color.textMuted }]} numberOfLines={1}>{m.title}</Text>}
        {!hidden && (m.heist || now || m.completedAt) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {m.heist && <Pill tone="amber">{t('Golpe')}</Pill>}
            {now && <Pill tone="pink">{t('Ahora')}</Pill>}
            {m.completedAt && <Text style={bits.small}>{shortDate(m.completedAt, lang)}{m.minutes ? ` · ${m.minutes} min` : ''}</Text>}
          </View>
        )}
      </View>
      {!hidden && <WhoBadge who={m.who} size={20} />}
      {m.status === 'done' && <Icon name="check" size={16} color={color.success} />}
    </View>
  );
}

const st = StyleSheet.create({
  node: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', backgroundColor: color.bg, marginTop: 26 },
  nodeDone: { backgroundColor: color.primary, borderColor: color.primary },
  nodeNow: { backgroundColor: color.highlight, borderColor: '#FFFFFF', shadowColor: color.highlight, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  nodeText: { fontFamily: font.black, fontSize: 12, color: color.textMuted },
  rail: { width: 3, flex: 1, marginTop: -2, marginBottom: -30, borderRadius: 2 },
  chapter: { flex: 1, gap: 8, padding: 10, marginBottom: 12, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  chapterNow: { borderColor: color.highlight, borderWidth: 1.5, backgroundColor: 'rgba(255,143,184,0.10)' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { fontFamily: font.blackItalic, fontSize: 19, lineHeight: 22, letterSpacing: -0.3, color: color.text },
  mission: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 6, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  missionNow: { backgroundColor: 'rgba(255,143,184,0.14)', borderRadius: 12, borderTopColor: 'transparent' },
  order: { width: 22, fontFamily: font.black, fontSize: 12, color: color.textSubtle, textAlign: 'center', fontVariant: ['tabular-nums'] },
  mTitle: { fontFamily: font.extrabold, fontSize: 14, color: color.text },
  trophyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.05)' },
});
