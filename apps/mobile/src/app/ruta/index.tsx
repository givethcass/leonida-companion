// Tu ruta al 100%: the whole suggested order. How far along you are, what you left behind, and the seven stages,
// the one you're in open, each with its steps: the chapter's missions, the characters who open up, the sweeps
// of the region (grouped by kind and region when there are many) and what you lose when the chapter closes.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/lib/lang';
import { useRoute } from '@/lib/tracker';
import { minutesText, regionName, StepRow, st as bits } from '@/route/bits';
import { Ring } from '@/ui/fx';
import { Icon } from '@/ui/Icon';
import { Body, Button, Progress, Screen } from '@/ui/kit';
import { color, font } from '@/ui/theme';

export default function RouteScreen() {
  const t = useT();
  const r = useRoute();
  const [open, setOpen] = useState<number>(r.current);
  const [showBehind, setShowBehind] = useState(false);
  const stage = r.route.stages[r.current];

  if (!r.tracker.started) {
    return (
      <Screen back title={t('Tu ruta al 100%')}>
        <Body muted>{t('Aún no empiezas tu ruta. Te lleva paso a paso, desde la primera misión, con lo que hay que recoger en cada zona y dónde está en el mapa.')}</Body>
        <Button onPress={() => router.replace('/ruta/empezar')}>{t('Empezar mi ruta')}</Button>
      </Screen>
    );
  }

  return (
    <Screen back title={t('Tu ruta al 100%')}>
      <View style={[bits.card, { flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
        <Ring value={r.percent / 100} size={84} stroke={8} label={t('Ruta')} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={bits.overline}>{t('Etapa {a} de {b}', { a: stage.n, b: r.route.stages.length })}</Text>
          <Text style={st.stageName}>{t(stage.title)}</Text>
          <Text style={bits.sub}>{t('El orden es una sugerencia para viajar menos. Ve a tu ritmo: nada se pierde salvo lo que dice cada capítulo antes de cerrar.')}</Text>
        </View>
      </View>

      {r.behind.length > 0 && (
        <View style={bits.card}>
          <Pressable onPress={() => setShowBehind((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: showBehind }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 40 }}>
            <Icon name="clock" size={18} color={color.highlight} />
            <Text style={[bits.title, { flex: 1 }]}>{t('Te quedó atrás: {a} tramos', { a: r.behind.length })}</Text>
            <View style={{ transform: [{ rotate: showBehind ? '90deg' : '0deg' }] }}><Icon name="chev" size={15} color={color.textSubtle} /></View>
          </Pressable>
          {showBehind && r.behind.slice(0, 20).map((s) => <StepRow key={s.id} r={r} s={s} />)}
          {showBehind && r.behind.length > 20 && <Text style={bits.sub}>{t('y {a} más en sus etapas', { a: r.behind.length - 20 })}</Text>}
        </View>
      )}

      {r.route.stages.map((g, si) => {
        let a = 0, b = 0;
        for (const s of g.steps) { const [x, y] = r.count(s); a += x; b += y; }
        const done = a >= b, isOpen = open === si;
        // Steps in order, sweeps of the same kind and region gathered under one heading.
        const groups: { head: string; items: typeof g.steps }[] = [];
        for (const s of g.steps) {
          const head = s.type === 'sweep' ? `${t(r.route.kinds[s.kind!])} · ${regionName(s.region)}` : '';
          const last = groups[groups.length - 1];
          if (last && last.head === head && head) last.items.push(s); else groups.push({ head, items: [s] });
        }
        return (
          <View key={g.n} style={[bits.card, si === r.current && { borderColor: 'rgba(255,173,54,0.55)' }]}>
            <Pressable onPress={() => setOpen(isOpen ? -1 : si)} accessibilityRole="button" accessibilityState={{ expanded: isOpen }} style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <View style={[st.n, done && { backgroundColor: color.success }, si === r.current && !done && { backgroundColor: color.primary }]}>
                {done ? <Icon name="check" size={18} color="#0d2419" /> : <Text style={[st.nText, si === r.current && { color: color.onAction }]}>{g.n}</Text>}
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={bits.title}>{t(g.title)}</Text>
                <Text style={bits.sub}>{t(g.sub)}{g.minutes ? ` · ~${minutesText(g.minutes)}` : ''}</Text>
                <Progress value={b ? a / b : 0} tint={done ? color.success : undefined} height={4} />
              </View>
            </Pressable>
            {isOpen && groups.map((gr, i) => (
              <View key={i}>
                {gr.head ? <Text style={st.group}>{gr.head} · {gr.items.filter(r.done).length}/{gr.items.length} {t('tramos')}</Text> : null}
                {gr.items.map((s) => <StepRow key={s.id} r={r} s={s} />)}
              </View>
            ))}
          </View>
        );
      })}
      <Text style={[bits.sub, { textAlign: 'center' }]}>{t('Ubicaciones: gta6map.io · Mapa: gtadb.org. Orden, tramos y tiempos son sugerencia de la app.')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  stageName: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 23, color: color.text },
  n: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.1)' },
  nText: { fontFamily: font.black, fontSize: 16, color: color.primary },
  group: { fontFamily: font.extrabold, fontSize: 12, color: color.textSubtle, marginTop: 10 },
});
