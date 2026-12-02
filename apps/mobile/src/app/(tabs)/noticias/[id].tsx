// One news item, with its scene as an edge-to-edge cover. If the demo clock has not reached it, it does not exist yet.
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { NewsItem } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago, longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { NEWS_KIND, newsScene } from '@/lib/news';
import { Reveal } from '@/ui/fx';
import { Body, Card, display, Hero, Pill, Screen, SectionHead, Tap } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { color, font } from '@/ui/theme';

export default function NewsDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useLang();
  const { now } = useClock();
  const n = api.find<NewsItem>(`/news/${id}`, { at: now });
  if (!n) return <Screen back><Card><Body>{t('Esta noticia todavía no existe en este momento de la demo.')}</Body></Card></Screen>;
  const more = api.get<NewsItem[]>('/news', { at: now }).filter((x) => x.id !== n.id).slice(0, 3);

  const hero = (
    <Hero scene={newsScene(n)} height={400}>
      <Reveal delay={60}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pill tone={NEWS_KIND[n.kind].tone}>{t(NEWS_KIND[n.kind].label)}</Pill>
          <Pill tone="glass">{ago(n.publishedAt, now, t)}</Pill>
        </View>
      </Reveal>
      <Reveal delay={140}><Text style={[display.hero, { fontSize: 40, lineHeight: 43 }]} accessibilityRole="header">{t(n.title)}</Text></Reveal>
      <Reveal delay={200}><Text style={st.date}>{longDate(n.publishedAt, lang)}</Text></Reveal>
    </Hero>
  );

  return (
    <Screen back hero={hero}>
      <Reveal delay={260}>
        <Text style={st.lead}>{t(n.summary)}</Text>
      </Reveal>
      {n.body.length > 0 && (
        <Reveal delay={300} style={{ gap: 12 }}>
          {n.body.map((para, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
              {n.kind === 'guide' && <View style={st.bullet}><Text style={st.bulletText}>{i + 1}</Text></View>}
              <Text style={[st.para, { flex: 1 }]}>{t(para)}</Text>
            </View>
          ))}
        </Reveal>
      )}
      {more.length > 0 && (
        <Reveal delay={340} style={{ gap: 10 }}>
          <SectionHead title={t('Más noticias')} />
          {more.map((m) => (
            <Tap key={m.id} onPress={() => router.push(`/noticias/${m.id}`)} label={t(m.title)} style={st.row}>
              <Scene name={newsScene(m)} height={64} radius={12} fade={false} style={{ width: 64 }} />
              <View style={{ flex: 1, gap: 4 }}>
                <Pill tone={NEWS_KIND[m.kind].tone}>{t(NEWS_KIND[m.kind].label)}</Pill>
                <Text style={st.title} numberOfLines={2}>{t(m.title)}</Text>
              </View>
            </Tap>
          ))}
        </Reveal>
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  date: { fontFamily: font.bold, fontSize: 13, color: color.textMuted },
  lead: { fontFamily: font.medium, fontSize: 19, lineHeight: 28, color: color.text, borderLeftWidth: 3, borderLeftColor: color.highlight, paddingLeft: 14 },
  para: { fontFamily: font.medium, fontSize: 16, lineHeight: 25, color: color.textMuted },
  bullet: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(95,211,160,0.18)', marginTop: 0 },
  bulletText: { fontFamily: font.black, fontSize: 12, color: color.success },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  title: { fontFamily: font.extrabold, fontSize: 14.5, lineHeight: 18, color: color.text },
});
