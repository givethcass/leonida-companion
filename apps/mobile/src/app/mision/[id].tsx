// One story mission, as a guide card: who gives it and where it starts, what happens, the tip that matters,
// what you get, and the warnings (missables, choices, points of no return). Prev/next walk the story in order.
// A mission the player hasn't reached stays behind the spoiler shield until they choose to see it.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Chapter, Mission, Region } from '@/api/types';
import { useLang } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { Icon, type IconName } from '@/ui/Icon';
import { Button, Hero, Pill, Screen } from '@/ui/kit';
import { REGION_SCENE } from '@/ui/Scene';
import { color, font } from '@/ui/theme';
import { shortDate, st as bits, WHO_NAME, WhoBadge } from '@/story/bits';
import { Sources } from '@/story/StoryTab';

export default function MissionScreen() {
  const { t, lang } = useLang();
  const { id, ver } = useLocalSearchParams<{ id: string; ver?: string }>();
  const missions = api.get<Mission[]>('/story/missions');
  const chapters = api.get<Chapter[]>('/story/chapters');
  const regions = api.get<Region[]>('/map/regions');
  const i = Math.max(0, missions.findIndex((m) => m.id === id));
  const m = missions[i];
  const c = chapters.find((x) => x.n === m.chapter)!;
  const [revealed, setRevealed] = useState<string | null>(ver ? 'all' : null);
  const hidden = m.status === 'locked' && revealed !== 'all' && revealed !== m.id;
  const go = (k: number) => { const n = missions[k]; if (n) router.setParams({ id: n.id }); };
  const status = m.status === 'done' ? t('Completada') : m.status === 'current' ? t('En curso') : t('Pendiente');

  const hero = (
    <Hero scene={REGION_SCENE[m.region]} height={260}>
      <View style={st.heroCard}>
      <Text style={[bits.overline, st.heroLine]}>{t('Capítulo {a}', { a: c.n })} · {c.title} · {t('Misión {a} de {b}', { a: m.order, b: c.missions })}</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text style={st.title} numberOfLines={2}>{hidden ? t('Misión oculta') : m.title}</Text>
        {!hidden && <WhoBadge who={m.who} size={28} />}
      </View>
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <Pill tone={m.status === 'done' ? 'green' : m.status === 'current' ? 'pink' : 'glass'}>{status}</Pill>
        {m.heist && !hidden && <Pill tone="amber">{t('Golpe')}</Pill>}
        {m.completedAt && <Text style={bits.small}>{shortDate(m.completedAt, lang)}{m.minutes ? ` · ${m.minutes} min` : ''}</Text>}
      </View>
      </View>
    </Hero>
  );

  return (
    <Screen back hero={hero}>
      {hidden ? (
        <View style={st.shield}>
          <Icon name="shield" size={28} color={color.success} />
          <Text style={[bits.rowTitle, { textAlign: 'center' }]}>{t('Todavía no llegas a esta misión')}</Text>
          <Text style={[bits.note, { textAlign: 'center' }]}>{t('El escudo anti-spoilers oculta su nombre y su ficha. Puedes verla de todos modos.')}</Text>
          <Button ghost onPress={() => setRevealed(m.id)}>{t('Mostrar la ficha')}</Button>
        </View>
      ) : (
        <Reveal key={m.id}>
          <View style={{ gap: 14 }}>
            <View style={st.facts}>
              <Fact icon="person" label={t('Juegas con')} value={WHO_NAME[m.who]} />
              {m.giver && <Fact icon="chat" label={t('Te la da')} value={m.giver} />}
              <Fact icon="pin" label={t('Empieza en')} value={m.start ? t(m.start) : regions.find((r) => r.id === m.region)!.name} />
            </View>

            <Block title={t('De qué va')}><Text style={st.body}>{t(m.about)}</Text></Block>
            {m.noReturn && <Callout icon="noReturn" tint={color.danger} title={t('Punto sin retorno')} text={t(m.noReturn)} />}
            {m.missable && <Callout icon="warn" tint={color.action} title={t('Se puede perder')} text={t(m.missable)} />}
            {m.choice && <Callout icon="split" tint={color.highlight} title={t('Decisión')} text={t(m.choice)} />}
            {m.tip && <Callout icon="bulb" tint={color.primary} title={t('Consejo')} text={t(m.tip)} />}
            {m.reward && <Callout icon="gift" tint={color.success} title={t('Recompensa')} text={t(m.reward)} />}
            {m.note && <Text style={[bits.note, { fontStyle: 'italic' }]}>{t('Ojo:')} {t(m.note)}</Text>}
            <Sources chapter={c} />
          </View>
        </Reveal>
      )}

      <View style={st.nav}>
        <Step label={t('Anterior')} title={missions[i - 1] && !(missions[i - 1].status === 'locked' && revealed !== 'all') ? missions[i - 1].title : undefined} onPress={i > 0 ? () => go(i - 1) : undefined} dir="back" />
        <Step label={t('Siguiente')} title={missions[i + 1] && !(missions[i + 1].status === 'locked' && revealed !== 'all') ? missions[i + 1].title : undefined} onPress={i < missions.length - 1 ? () => go(i + 1) : undefined} dir="chev" />
      </View>
    </Screen>
  );
}

function Fact({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={st.fact}>
      <Icon name={icon} size={16} color={color.textSubtle} />
      <View style={{ flex: 1 }}>
        <Text style={bits.overline}>{label}</Text>
        <Text style={st.factValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={{ gap: 6 }}><Text style={bits.overline}>{title}</Text>{children}</View>;
}

function Callout({ icon, tint, title, text }: { icon: IconName; tint: string; title: string; text: string }) {
  return (
    <View style={[st.callout, { borderColor: `${tint}55`, backgroundColor: `${tint}14` }]}>
      <Icon name={icon} size={18} color={tint} />
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={[st.calloutTitle, { color: tint }]}>{title}</Text>
        <Text style={st.calloutText}>{text}</Text>
      </View>
    </View>
  );
}

function Step({ label, title, onPress, dir }: { label: string; title?: string; onPress?: () => void; dir: 'back' | 'chev' }) {
  const { t } = useLang();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole="button" style={[st.step, !onPress && { opacity: 0.35 }, dir === 'chev' && { alignItems: 'flex-end' }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {dir === 'back' && <Icon name="back" size={14} color={color.textSubtle} />}
        <Text style={bits.overline}>{label}</Text>
        {dir === 'chev' && <Icon name="chev" size={14} color={color.textSubtle} />}
      </View>
      <Text style={bits.rowTitle} numberOfLines={1}>{onPress ? title ?? t('Misión oculta') : '—'}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  heroCard: { alignSelf: 'flex-start', maxWidth: '100%', gap: 6, padding: 12, marginHorizontal: -12, marginBottom: -8, borderRadius: 18, backgroundColor: 'rgba(18,10,28,0.62)' },
  heroLine: { color: color.text, textShadowColor: 'rgba(0,0,0,0.9)', textShadowRadius: 8, textShadowOffset: { width: 0, height: 1 } },
  title: { flexShrink: 1, fontFamily: font.blackItalic, fontSize: 34, lineHeight: 37, letterSpacing: -0.6, color: color.text },
  shield: { alignItems: 'center', gap: 10, padding: 22, borderRadius: 22, backgroundColor: 'rgba(95,211,160,0.08)', borderWidth: 1, borderColor: 'rgba(95,211,160,0.3)' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  fact: { flexGrow: 1, flexBasis: 140, flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)' },
  factValue: { fontFamily: font.extrabold, fontSize: 14, color: color.text, marginTop: 2 },
  body: { fontFamily: font.medium, fontSize: 15.5, lineHeight: 23, color: color.text },
  callout: { flexDirection: 'row', gap: 10, padding: 12, borderRadius: 14, borderWidth: 1 },
  calloutTitle: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase' },
  calloutText: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.text },
  nav: { flexDirection: 'row', gap: 10, marginTop: 6 },
  step: { flex: 1, gap: 3, padding: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.06)' },
});
