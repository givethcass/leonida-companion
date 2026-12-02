// One news item. If the demo clock has not reached it, it does not exist yet.
import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import type { NewsItem } from '@/api/types';
import { useClock } from '@/lib/clock';
import { longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { NEWS_KIND } from '@/lib/news';
import { Sky } from '@/ui/Art';
import { Body, Card, Pill, Screen } from '@/ui/kit';
import { type } from '@/ui/theme';

export default function NewsDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t, lang } = useLang();
  const { now } = useClock();
  const n = api.find<NewsItem>(`/news/${id}`, { at: now });
  if (!n) return <Screen back><Card><Body>{t('Esta noticia todavía no existe en este momento de la demo.')}</Body></Card></Screen>;
  return (
    <Screen back>
      <Sky height={190} seed={n.id.length} />
      <View style={{ gap: 8 }}>
        <Pill tone={NEWS_KIND[n.kind].tone}>{t(NEWS_KIND[n.kind].label)}</Pill>
        <Text style={type.display} accessibilityRole="header">{t(n.title)}</Text>
        <Body muted>{longDate(n.publishedAt, lang)}</Body>
        <Body style={{ fontSize: 17, lineHeight: 25 }}>{t(n.summary)}</Body>
      </View>
    </Screen>
  );
}
