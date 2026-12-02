// 100%: the 35 requirements with the game's totals, grouped. The game only shows 100% once the story
// ends; the app keeps count from day one. The player's numbers are the demo's.
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import type { Completion, CompletionGroup, CompletionItem } from '@/api/types';
import { money } from '@/lib/format';
import { useT } from '@/lib/lang';
import { Reveal, Ring } from '@/ui/fx';
import { Progress, SectionHead } from '@/ui/kit';
import { color, font } from '@/ui/theme';
import { st as bits } from './bits';

const GROUPS: { id: CompletionGroup; label: string }[] = [
  { id: 'story', label: 'Historia y tareas' }, { id: 'collectibles', label: 'Coleccionables' }, { id: 'exploration', label: 'Exploración y estilo' },
  { id: 'activities', label: 'Actividades' }, { id: 'crime', label: 'Crimen' },
];
const COLLECTIBLE_IDS = new Set(['wainK', 'flamingos', 'hoops', 'underwater', 'magazines', 'meditation']);

export function CompletionTab({ completion: c }: { completion: Completion }) {
  const t = useT();
  const full = c.items.filter((i) => i.done >= i.required).length;
  return (
    <View style={{ gap: 12 }}>
      <Reveal>
        <View style={[bits.card, { flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
          <Ring value={c.percent / 100} size={104} stroke={10} label="100%" />
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.big}>{t('{a} de {b} requisitos', { a: full, b: c.items.length })}</Text>
            <Text style={bits.note}>
              {c.unlocked ? t('Ya puedes verlo en el juego, en Progreso > Estadísticas.') : t('El juego abre el 100% al terminar la historia, en Progreso > Estadísticas. Aquí llevas la cuenta desde ya y nada se puede perder.')}
            </Text>
          </View>
        </View>
      </Reveal>
      {GROUPS.map((g, gi) => {
        const items = c.items.filter((i) => i.group === g.id);
        return (
          <Reveal key={g.id} delay={60 + gi * 50} style={{ gap: 8 }}>
            <SectionHead title={t(g.label)} action={g.id === 'collectibles' ? t('Ver en el mapa') : undefined} onAction={g.id === 'collectibles' ? () => router.push('/mapa') : undefined} />
            <View style={[bits.card, { gap: 0, paddingVertical: 4 }]}>
              {items.map((i, k) => <ItemRow key={i.id} item={i} first={k === 0} />)}
            </View>
          </Reveal>
        );
      })}
      <Text style={bits.note}>{t('Totales del juego según las guías de PowerPyx y Push Square. Tu avance es el de la partida de demo.')}</Text>
    </View>
  );
}

function ItemRow({ item: i, first }: { item: CompletionItem; first: boolean }) {
  const t = useT();
  const fmt = (n: number) => (i.unit === 'money' ? money(n) : i.unit === 'percent' ? `${n}%` : `${n}`);
  const complete = i.done >= i.required;
  return (
    <View style={[st.row, !first && st.divider]}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <Text style={[bits.rowTitle, { flex: 1, fontSize: 14 }]}>{t(i.name)}</Text>
        <Text style={[bits.num, complete && { color: color.success }]}>{fmt(Math.min(i.done, i.required))}<Text style={st.of}> / {fmt(i.required)}</Text></Text>
      </View>
      <Progress value={Math.min(i.done / i.required, 1)} height={5} tint={complete ? color.success : undefined} />
      {(i.total != null && i.unit !== 'percent') || i.note || COLLECTIBLE_IDS.has(i.id) ? (
        <Text style={bits.small}>
          {[i.total != null && i.unit !== 'percent' ? t('{a} en el juego', { a: i.total }) : null, i.note ? t(i.note) : null].filter(Boolean).join(' · ')}
        </Text>
      ) : null}
    </View>
  );
}

const st = StyleSheet.create({
  big: { fontFamily: font.blackItalic, fontSize: 21, letterSpacing: -0.4, color: color.text },
  row: { gap: 6, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.07)' },
  of: { fontFamily: font.bold, fontSize: 12, color: color.textSubtle },
});
