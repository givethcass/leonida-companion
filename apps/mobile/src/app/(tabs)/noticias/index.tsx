// Noticias: newest first, only what the demo clock has reached. Filter by kind.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { NewsItem, NewsKind } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago } from '@/lib/format';
import { useT } from '@/lib/lang';
import { NEWS_KIND } from '@/lib/news';
import { Sky } from '@/ui/Art';
import { Body, Card, Pill, Row, Screen, Strong } from '@/ui/kit';
import { color, font, radius, type } from '@/ui/theme';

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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {[null, ...kinds].map((k) => {
          const on = k === kind;
          return (
            <Pressable key={k ?? 'all'} onPress={() => setKind(k)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={{ paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: on ? color.text : 'rgba(255,255,255,0.1)' }}>
              <Text style={{ fontFamily: font.bold, fontSize: 12, color: on ? color.bg : color.textMuted }}>{k ? t(NEWS_KIND[k].label) : t('Todas')}</Text>
            </Pressable>
          );
        })}
      </View>
      {first && (
        <Card onPress={() => router.push(`/noticias/${first.id}`)} label={t(first.title)} style={{ padding: 0, overflow: 'hidden' }}>
          <Sky height={140} seed={2} />
          <View style={{ padding: 12, gap: 6 }}>
            <Row><Pill tone={NEWS_KIND[first.kind].tone}>{t(NEWS_KIND[first.kind].label)}</Pill><Body muted style={{ fontSize: 12 }}>{ago(first.publishedAt, now, t)}</Body></Row>
            <Text style={type.headline}>{t(first.title)}</Text>
            <Body muted>{t(first.summary)}</Body>
          </View>
        </Card>
      )}
      {rest.map((n) => (
        <Card key={n.id} onPress={() => router.push(`/noticias/${n.id}`)} label={t(n.title)}>
          <Row><Pill tone={NEWS_KIND[n.kind].tone}>{t(NEWS_KIND[n.kind].label)}</Pill><Body muted style={{ fontSize: 12 }}>{ago(n.publishedAt, now, t)}</Body></Row>
          <Strong>{t(n.title)}</Strong>
        </Card>
      ))}
    </Screen>
  );
}
