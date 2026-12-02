// Ad banner for the invented sponsors: a retro poster in the brand's colors. No ad SDK, nothing tracked.
import { useId } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Sponsor } from '@/api/types';
import { useT } from '@/lib/lang';
import { Pill } from './kit';
import { font, SPONSOR_COLOR } from './theme';

export function SponsorAd({ sponsor, height = 120 }: { sponsor: Sponsor; height?: number }) {
  const t = useT();
  const [a, b] = SPONSOR_COLOR[sponsor.id] ?? ['#77466C', '#FF8FB8'];
  const id = `ad${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={{ height, borderRadius: 18, overflow: 'hidden', backgroundColor: a }} accessibilityLabel={`${t('Patrocinado')}: ${sponsor.name}. ${t(sponsor.line)}`}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 360 120" preserveAspectRatio="xMaxYMid slice">
        <Defs>
          <LinearGradient id={`${id}bg`} x1="0" y1="0" x2="1" y2="1"><Stop offset="0" stopColor={a} /><Stop offset="1" stopColor={b} /></LinearGradient>
          <LinearGradient id={`${id}sun`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#FFF3C4" /><Stop offset="1" stopColor={b} /></LinearGradient>
        </Defs>
        <Rect width={360} height={120} fill={`url(#${id}bg)`} />
        <G transform="rotate(-24 300 60)">
          {[0, 1, 2, 3].map((i) => <Rect key={i} x={190 + i * 26} y={-80} width={12} height={280} fill="#FFFFFF" opacity={0.1 + i * 0.04} />)}
        </G>
        <Circle cx={300} cy={92} r={58} fill={`url(#${id}sun)`} opacity={0.9} />
        {[0, 1, 2, 3].map((i) => <Rect key={i} x={230} y={84 + i * 9} width={140} height={2 + i} fill={a} opacity={0.85} />)}
      </Svg>
      <View style={{ flex: 1, padding: 16, justifyContent: 'space-between' }}>
        <Pill tone="glass">{t('Patrocinado')}</Pill>
        <View>
          <Text style={st.brand}>{sponsor.name}</Text>
          <Text style={st.line}>{t(sponsor.line)}</Text>
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  brand: { fontFamily: font.blackItalic, fontSize: 30, letterSpacing: -1, color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.35)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 6 },
  line: { fontFamily: font.bold, fontSize: 13, color: 'rgba(255,255,255,0.92)', marginTop: 1 },
});
