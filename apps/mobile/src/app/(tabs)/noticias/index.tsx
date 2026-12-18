// Noticias: newest first, only what the demo clock has reached. Filter by kind.
// The newest story is a big illustrated cover; the rest are rows with a thumbnail of their scene.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { NewsItem, NewsKind } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago } from '@/lib/format';
import { useT } from '@/lib/lang';
import { NEWS_KIND, newsScene } from '@/lib/news';
import { Reveal } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Body, display, Pill, Screen, Strip, Tap } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { color, font, radius } from '@/ui/theme';

export default function NewsScreen() {
  const t = useT();
  const { now } = useClock();
  const all = api.get<NewsItem[]>('/news', { at: now });
  const kinds = [...new Set(all.map((n) => n.kind))];
  const [kind, setKind] = useState<NewsKind | null>(null);
  const items = all.filter((n) => !kind || n.kind === kind);
  const [first, ...rest] = items;

  return (
    <Screen title={t('Noticias')}>
      <Strip gap={6}>
        {[null, ...kinds].map((k) => {
          const on = k === kind;
          const n = k ? all.filter((x) => x.kind === k).length : all.length;
          return (
            <Pressable key={k ?? 'all'} onPress={() => setKind(k)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={[st.chip, on && st.chipOn]}>
              <Text style={[st.chipText, on && { color: color.onAction }]}>{k ? t(NEWS_KIND[k].label) : t('Todas')}</Text>
              <Text style={[st.chipCount, on && { color: color.onAction }]}>{n}</Text>
            </Pressable>
          );
        })}
      </Strip>

      {first && (
        <Reveal key={`${kind}-${first.id}`}>
          <Tap onPress={() => router.push(`/noticias/${first.id}`)} label={t(first.title)}>
            <View style={{ height: 300 }}>
              <Scene name={newsScene(first)} height={300} radius={22} />
              <View style={st.top}>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Pill tone={NEWS_KIND[first.kind].tone}>{t(NEWS_KIND[first.kind].label)}</Pill>
                  <Pill tone="glass">{ago(first.publishedAt, now, t)}</Pill>
                </View>
              </View>
              <View style={st.bottom}>
                <Text style={display.title}>{t(first.title)}</Text>
                <Body lines={2} style={{ color: color.textMuted }}>{t(first.summary)}</Body>
              </View>
            </View>
          </Tap>
        </Reveal>
      )}

      {rest.map((n, i) => (
        <Reveal key={`${kind}-${n.id}`} delay={80 + i * 60}>
          <Tap onPress={() => router.push(`/noticias/${n.id}`)} label={t(n.title)} style={st.row}>
            <Scene name={newsScene(n)} height={84} radius={14} fade={false} style={{ width: 84 }} />
            <View style={{ flex: 1, gap: 5 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pill tone={NEWS_KIND[n.kind].tone}>{t(NEWS_KIND[n.kind].label)}</Pill>
                <Text style={st.ago}>{ago(n.publishedAt, now, t)}</Text>
              </View>
              <Text style={st.title} numberOfLines={2}>{t(n.title)}</Text>
            </View>
            <Icon name="chev" size={16} color={color.textSubtle} />
          </Tap>
        </Reveal>
      ))}
    </Screen>
  );
}

const st = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 13, height: 34, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.08)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  chipOn: { backgroundColor: color.action, borderColor: color.action },
  chipText: { fontFamily: font.extrabold, fontSize: 12.5, color: color.textMuted },
  chipCount: { fontFamily: font.bold, fontSize: 11, color: color.textSubtle },
  top: { position: 'absolute', top: 14, left: 14, right: 14 },
  bottom: { position: 'absolute', left: 16, right: 16, bottom: 16, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 12, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  title: { fontFamily: font.extrabold, fontSize: 15, lineHeight: 19, color: color.text },
  ago: { fontFamily: font.bold, fontSize: 11.5, color: color.textSubtle },
});
