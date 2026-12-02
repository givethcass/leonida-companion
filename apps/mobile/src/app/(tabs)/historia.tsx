// Mi historia: progress ring and the ten chapters as a timeline, each with the scene of where it happens.
// Missions, stats, garage and properties arrive in week 3.
import { StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Mission, Player, RegionId } from '@/api/types';
import { useT } from '@/lib/lang';
import { CountUp, Reveal, Ring } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Pill, Screen } from '@/ui/kit';
import { REGION_SCENE, Scene } from '@/ui/Scene';
import { color, font } from '@/ui/theme';

const TITLES = ['Golpe de suerte', 'Cuentas pendientes', 'Sal y azúcar', 'Aguas bajas', 'Fuera de temporada', 'Cumbre', 'Puentes largos', 'Ciudad mágica', 'Todo o nada', 'El último atardecer'];

/** The region where most of a chapter's missions happen. */
function mainRegion(ms: Mission[]): RegionId {
  const n = new Map<RegionId, number>();
  for (const m of ms) n.set(m.region, (n.get(m.region) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1])[0][0];
}

export default function StoryScreen() {
  const t = useT();
  const p = api.get<Player>('/me');
  const missions = api.get<Mission[]>('/story/missions');
  const chapters = [...new Set(missions.map((m) => m.chapter))];
  const done = missions.filter((m) => m.status === 'done').length;
  const golds = missions.filter((m) => m.medal === 'gold').length;

  return (
    <Screen title={t('Mi historia')}>
      <Reveal>
        <View style={st.summary}>
          <Ring value={p.storyPercent / 100} size={112} stroke={10} label={t('Historia')} />
          <View style={{ flex: 1, gap: 10 }}>
            <Text style={st.tag}>{p.gamertag} · {p.platform}</Text>
            <Kpi value={done} format={(n) => `${Math.round(n)}/${missions.length}`} label={t('Misiones')} />
            <View style={{ flexDirection: 'row', gap: 16 }}>
              <Kpi value={p.playtimeHours} format={(n) => t('{a} h', { a: Math.round(n) })} label={t('Tiempo de juego')} />
              <Kpi value={golds} format={(n) => `${Math.round(n)}`} label={t('Oro')} />
            </View>
          </View>
        </View>
      </Reveal>

      <View style={{ marginTop: 6 }}>
        {chapters.map((n, i) => {
          const ms = missions.filter((m) => m.chapter === n);
          const doneHere = ms.filter((m) => m.status === 'done').length;
          const current = ms.some((m) => m.status === 'current');
          const complete = doneHere === ms.length;
          const locked = !current && doneHere === 0;
          const last = i === chapters.length - 1;
          return (
            <Reveal key={n} delay={60 + i * 50}>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                {/* The rail: a node per chapter, joined by a line that is lit up to the chapter in progress. */}
                <View style={{ width: 28, alignItems: 'center' }}>
                  <View style={[st.node, complete && st.nodeDone, current && st.nodeNow]}>
                    {complete ? <Icon name="check" size={14} color={color.onAction} /> : <Text style={[st.nodeText, current && { color: color.onHighlight }]}>{n}</Text>}
                  </View>
                  {!last && <View style={[st.rail, { backgroundColor: complete ? color.primary : 'rgba(255,255,255,0.14)' }]} />}
                </View>
                <View style={[st.chapter, current && st.chapterNow, locked && { opacity: 0.5 }]}>
                  <Scene name={REGION_SCENE[mainRegion(ms)]} height={64} radius={12} fade={false} style={{ width: 64 }} />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={st.overline}>{t('Capítulo {a}', { a: n })}</Text>
                    <Text style={st.title} numberOfLines={1}>{t(TITLES[n - 1])}</Text>
                    {current ? <Pill tone="pink">{t('En curso')}</Pill> : <Text style={st.count}>{doneHere}/{ms.length} {t('Misiones').toLowerCase()}</Text>}
                  </View>
                </View>
              </View>
            </Reveal>
          );
        })}
      </View>
    </Screen>
  );
}

function Kpi({ value, format, label }: { value: number; format: (n: number) => string; label: string }) {
  return (
    <View>
      <CountUp value={value} format={format} style={st.kpiValue} />
      <Text style={st.kpiLabel}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  tag: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: color.primary },
  kpiValue: { fontFamily: font.blackItalic, fontSize: 24, letterSpacing: -0.7, color: color.text, fontVariant: ['tabular-nums'] },
  kpiLabel: { fontFamily: font.bold, fontSize: 10, letterSpacing: 0.6, textTransform: 'uppercase', color: color.textSubtle },
  node: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)', backgroundColor: color.bg, marginTop: 22 },
  nodeDone: { backgroundColor: color.primary, borderColor: color.primary },
  nodeNow: { backgroundColor: color.highlight, borderColor: '#FFFFFF', shadowColor: color.highlight, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  nodeText: { fontFamily: font.black, fontSize: 12, color: color.textMuted },
  rail: { width: 3, flex: 1, marginTop: -2, marginBottom: -24, borderRadius: 2 },
  chapter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, marginBottom: 10, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  chapterNow: { borderColor: color.highlight, borderWidth: 1.5, backgroundColor: 'rgba(255,143,184,0.12)' },
  overline: { fontFamily: font.bold, fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase', color: color.textSubtle },
  title: { fontFamily: font.blackItalic, fontSize: 18, letterSpacing: -0.3, color: color.text },
  count: { fontFamily: font.bold, fontSize: 12, color: color.textMuted },
});
