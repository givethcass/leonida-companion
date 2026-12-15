// One community photo, big: who took it, where (with a link to that exact place on the map), how it was
// shot in photo mode, and what other players said about it.
import { useLocalSearchParams } from 'expo-router';
import { Image, StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Community, Region } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago, compact } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { Icon } from '@/ui/Icon';
import { Body, Button, Overline, Screen } from '@/ui/kit';
import { Avatar, Byline, FollowButton, LikeButton, openOnMap } from '@/ui/photo';
import { PHOTO_ART, photoRatio } from '@/ui/Scene';
import { useLayout } from '@/ui/layout';
import { color, font } from '@/ui/theme';

export default function PhotoScreen() {
  const { t } = useLang();
  const { now } = useClock();
  const { width, wide } = useLayout();
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = api.get<Community>('/community');
  const regions = api.get<Region[]>('/map/regions');
  const ph = c.photos.find((p) => p.id === id) ?? c.photos[0];
  const region = regions.find((r) => r.id === ph.region)!.name;
  const height = Math.min(width / photoRatio(ph.art), wide ? 680 : 560);
  const shot = [
    { label: 'Hora del juego', value: ph.mode.time },
    { label: 'Clima', value: t(ph.mode.weather) },
    { label: 'Filtro', value: t(ph.mode.filter) },
    { label: 'Lente', value: ph.mode.lens },
  ];

  const hero = (
    <View style={{ height, backgroundColor: '#0E0A12' }}>
      <Image source={PHOTO_ART[ph.art]} resizeMode={wide ? 'contain' : 'cover'} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} accessibilityLabel={t(ph.caption)} />
    </View>
  );

  return (
    <Screen back hero={hero}>
      <View style={st.head}>
        <Byline photo={ph} region={region} />
        <FollowButton photo={ph} />
      </View>
      <Text style={st.caption}>{t(ph.caption)}</Text>
      <View style={st.actions}>
        <LikeButton photo={ph} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Icon name="chat" size={19} />
          <Text style={st.count}>{compact(ph.comments)}</Text>
        </View>
        <Text style={st.ago}>{ago(ph.takenAt, now, t)}</Text>
      </View>

      <View style={st.place}>
        <View style={st.pin}><Icon name="pin" size={20} color={color.onAction} /></View>
        <View style={{ flex: 1 }}>
          <Overline>{t('Tomada en')}</Overline>
          <Text style={st.placeName} numberOfLines={1}>{ph.place.name}</Text>
          <Text style={st.small}>{region}</Text>
        </View>
        <Button onPress={() => openOnMap(ph.place.id)}>{t('Ver en el mapa')}</Button>
      </View>

      <Overline>{t('Modo foto')}</Overline>
      <View style={st.grid}>
        {shot.map((s) => (
          <View key={s.label} style={st.cell}>
            <Text style={st.small}>{t(s.label)}</Text>
            <Text style={st.cellValue} numberOfLines={1}>{s.value}</Text>
          </View>
        ))}
      </View>

      <Overline>{t('{a} comentarios', { a: compact(ph.comments) })}</Overline>
      <View style={{ gap: 12 }}>
        {ph.replies.map((r, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
            <Avatar name={r.author} region={ph.region} size={30} />
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={st.replyAuthor}>@{r.author}</Text>
              <Body>{t(r.text)}</Body>
            </View>
          </View>
        ))}
        <Body muted style={{ fontSize: 12 }}>{t('Los comentarios son de ejemplo, como el resto de la comunidad.')}</Body>
      </View>
    </Screen>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  caption: { fontFamily: font.blackItalic, fontSize: 26, lineHeight: 30, letterSpacing: -0.6, color: color.text },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  count: { fontFamily: font.extrabold, fontSize: 13, color: color.text, fontVariant: ['tabular-nums'] },
  ago: { flex: 1, textAlign: 'right', fontFamily: font.semibold, fontSize: 12, color: color.textSubtle },
  place: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: 'rgba(255,173,54,0.1)', borderWidth: 1, borderColor: 'rgba(255,173,54,0.35)' },
  pin: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: color.action },
  placeName: { fontFamily: font.extrabold, fontSize: 16, color: color.text },
  small: { fontFamily: font.semibold, fontSize: 12, color: color.textSubtle },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cell: { flexGrow: 1, flexBasis: '45%', gap: 2, padding: 12, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  cellValue: { fontFamily: font.extrabold, fontSize: 15, color: color.text },
  replyAuthor: { fontFamily: font.extrabold, fontSize: 13, color: color.text },
});
