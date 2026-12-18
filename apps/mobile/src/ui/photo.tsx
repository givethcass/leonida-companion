// Pieces shared by the community feed and the photo viewer: the picture, its author, likes and follows,
// and the links to the viewer and to the photo's place on the map.
import { router } from 'expo-router';
import { useId } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Photo, PhotoArt, RegionId } from '@/api/types';
import { compact } from '@/lib/format';
import { useT } from '@/lib/lang';
import { useSocial } from '@/lib/social';
import { Icon } from './Icon';
import { PHOTO_ART, photoRatio } from './Scene';
import { color, font, radius, REGION_COLOR } from './theme';

export const openPhoto = (id: string) => router.push(`/foto/${id}`);
export const openOnMap = (place: string) => router.push(`/mapa?p=${encodeURIComponent(place)}`);

/** Game time · weather · filter · lens, as photo mode saved them. */
export const photoMeta = (ph: Photo, t: (s: string) => string) => [ph.mode.time, t(ph.mode.weather), t(ph.mode.filter), ph.mode.lens].join(' · ');

/** The painting at its own shape (portrait photos, landscape region scenes), or at a fixed height. */
export function PhotoImage({ art, label, height, style }: { art: PhotoArt; label: string; height?: number; style?: ViewStyle }) {
  return (
    <View style={[height ? { height } : { aspectRatio: photoRatio(art) }, { width: '100%', overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)' }, style]}>
      <Image source={PHOTO_ART[art]} resizeMode="cover" style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} accessibilityLabel={label} />
    </View>
  );
}

/** Dark fade at the bottom of a picture, so text on it stays readable. */
export function Shade({ from = 0.35 }: { from?: number }) {
  const id = `sh${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 1 1" pointerEvents="none">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <Stop offset={from} stopColor="#140E19" stopOpacity="0" />
          <Stop offset="1" stopColor="#140E19" stopOpacity="0.92" />
        </LinearGradient>
      </Defs>
      <Rect width="1" height="1" fill={`url(#${id})`} />
    </Svg>
  );
}

export function Avatar({ name, region, size = 34 }: { name: string; region: RegionId; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: REGION_COLOR[region] }}>
      <Text style={{ fontFamily: font.blackItalic, fontSize: size * 0.46, color: color.bg }}>{name[0]}</Text>
    </View>
  );
}

export function LikeButton({ photo, light }: { photo: Photo; light?: boolean }) {
  const t = useT();
  const { isLiked, toggleLike } = useSocial();
  const on = isLiked(photo.id);
  return (
    <Pressable onPress={() => toggleLike(photo.id)} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={t('Me gusta')} hitSlop={8} style={st.action}>
      <Icon name="heart" size={20} color={on ? color.highlight : light ? '#FFFFFF' : color.text} />
      <Text style={[st.count, on && { color: color.highlight }]}>{compact(photo.likes + (on ? 1 : 0))}</Text>
    </Pressable>
  );
}

export function FollowButton({ photo }: { photo: Photo }) {
  const t = useT();
  const { follows, toggleFollow } = useSocial();
  const on = follows(photo.author, photo.followed);
  return (
    <Pressable onPress={() => toggleFollow(photo.author, photo.followed)} accessibilityRole="button" accessibilityState={{ selected: on }} hitSlop={6}
      style={[st.follow, on && { backgroundColor: 'transparent', borderColor: 'rgba(255,255,255,0.25)' }]}>
      <Text style={[st.followText, on && { color: color.textMuted }]}>{on ? t('Siguiendo') : t('Seguir')}</Text>
    </Pressable>
  );
}

/** Author with avatar, and the place and region underneath. */
export function Byline({ photo, region, light }: { photo: Photo; region: string; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
      <Avatar name={photo.author} region={photo.region} />
      <View style={{ flex: 1 }}>
        <Text style={st.author} numberOfLines={1}>@{photo.author}</Text>
        <Text style={[st.where, light && { color: 'rgba(255,255,255,0.8)' }]} numberOfLines={1}>{photo.place.name} · {region}</Text>
      </View>
    </View>
  );
}

export function MapLink({ place, label }: { place: string; label: string }) {
  return (
    <Pressable onPress={() => openOnMap(place)} accessibilityRole="link" hitSlop={8} style={st.action}>
      <Icon name="pin" size={18} color={color.primary} />
      <Text style={[st.count, { color: color.primary }]}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  action: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  count: { fontFamily: font.extrabold, fontSize: 13, color: color.text, fontVariant: ['tabular-nums'] },
  follow: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: color.action, borderWidth: 1, borderColor: color.action },
  followText: { fontFamily: font.extrabold, fontSize: 12, color: color.onAction },
  author: { fontFamily: font.extrabold, fontSize: 14, color: color.text },
  where: { fontFamily: font.semibold, fontSize: 12, color: color.textSubtle },
});
