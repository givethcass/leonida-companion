// Trophies: all 55, by tier and by kind. Story trophies that name a later mission stay hidden behind
// the spoiler shield until earned. Names and requirements are the game's; earned dates are the demo's.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Trophy, TrophyGroup, TrophyTier } from '@/api/types';
import { useLang } from '@/lib/lang';
import { Reveal } from '@/ui/fx';
import { SectionHead } from '@/ui/kit';
import { color, font, radius } from '@/ui/theme';
import { Masked, Medal, shortDate, st as bits, TIER_COLOR } from './bits';

const TIERS: { id: TrophyTier; label: string }[] = [
  { id: 'platinum', label: 'Platino' }, { id: 'gold', label: 'Oro' }, { id: 'silver', label: 'Plata' }, { id: 'bronze', label: 'Bronce' },
];
const GROUPS: { id: TrophyGroup; label: string }[] = [
  { id: 'story', label: 'Historia' }, { id: 'side', label: 'Secundarias' }, { id: 'collectibles', label: 'Coleccionables y exploración' },
  { id: 'crime', label: 'Crimen' }, { id: 'activities', label: 'Actividades' }, { id: 'other', label: 'Otros' },
];
type Filter = 'all' | 'earned' | 'left';

export function TrophiesTab({ trophies, shield }: { trophies: Trophy[]; shield: boolean }) {
  const { t } = useLang();
  const [filter, setFilter] = useState<Filter>('all');
  const earned = trophies.filter((x) => x.earnedAt).length;
  const shown = trophies.filter((x) => filter === 'all' || (filter === 'earned' ? x.earnedAt : !x.earnedAt));

  return (
    <View style={{ gap: 12 }}>
      <Reveal>
        <View style={bits.card}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <Text style={st.big}>{earned}</Text>
            <Text style={st.of}>/ {trophies.length} {t('trofeos')}</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {TIERS.map((tier) => {
              const all = trophies.filter((x) => x.tier === tier.id);
              const got = all.filter((x) => x.earnedAt).length;
              return (
                <View key={tier.id} style={[st.tier, { borderColor: `${TIER_COLOR[tier.id]}66` }]}>
                  <View style={[st.tierDot, { backgroundColor: TIER_COLOR[tier.id] }]} />
                  <Text style={[bits.num, { fontSize: 16 }]}>{got}/{all.length}</Text>
                  <Text style={bits.kpiLabel}>{t(tier.label)}</Text>
                </View>
              );
            })}
          </View>
          <Text style={bits.note}>{t('Ninguno se puede perder. El platino, Vice Got a Price!, pide todos los demás.')}</Text>
        </View>
      </Reveal>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['all', 'earned', 'left'] as Filter[]).map((f) => (
          <Pressable key={f} onPress={() => setFilter(f)} accessibilityRole="tab" accessibilityState={{ selected: filter === f }} style={[st.filter, filter === f && st.filterOn]}>
            <Text style={[st.filterText, filter === f && { color: color.onHighlight }]}>{t({ all: 'Todos', earned: 'Ganados', left: 'Pendientes' }[f])}</Text>
          </Pressable>
        ))}
      </View>

      {GROUPS.map((g, gi) => {
        const list = shown.filter((x) => x.group === g.id);
        if (!list.length) return null;
        return (
          <Reveal key={g.id} delay={40 + gi * 40} style={{ gap: 8 }}>
            <SectionHead title={`${t(g.label)} · ${list.length}`} />
            <View style={[bits.card, { gap: 0, paddingVertical: 4 }]}>
              {list.map((x, i) => <TrophyRow key={x.id} trophy={x} first={i === 0} hide={shield && Boolean(x.spoiler) && !x.earnedAt} />)}
            </View>
          </Reveal>
        );
      })}
    </View>
  );
}

function TrophyRow({ trophy: x, first, hide }: { trophy: Trophy; first: boolean; hide: boolean }) {
  const { t, lang } = useLang();
  return (
    <View style={[st.row, !first && st.divider]}>
      <Medal tier={x.tier} earned={Boolean(x.earnedAt)} size={38} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[bits.rowTitle, !x.earnedAt && { color: color.textMuted }]}>{x.name}</Text>
        {hide ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><Masked width={70} /><Text style={bits.small}>{t('Oculto para evitar spoilers')}</Text></View>
          : <Text style={bits.note}>{t(x.desc)}</Text>}
      </View>
      <Text style={[bits.small, x.earnedAt && { color: color.success }]}>{x.earnedAt ? shortDate(x.earnedAt, lang) : ''}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  big: { fontFamily: font.blackItalic, fontSize: 44, letterSpacing: -1.4, color: color.text, fontVariant: ['tabular-nums'] },
  of: { fontFamily: font.extrabold, fontSize: 16, color: color.textSubtle },
  tier: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 10, borderRadius: 14, borderWidth: 1, backgroundColor: 'rgba(255,255,255,0.04)' },
  tierDot: { width: 12, height: 12, borderRadius: 6 },
  filter: { paddingHorizontal: 14, height: 32, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)' },
  filterOn: { backgroundColor: color.highlight, borderColor: color.highlight },
  filterText: { fontFamily: font.extrabold, fontSize: 12.5, color: color.textMuted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
});
