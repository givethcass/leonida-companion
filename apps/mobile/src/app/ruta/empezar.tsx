// Starting the route to 100%. What it is in three lines, where it picks up (the mission the player said they're on
// in the first-run setup, the Prologue for someone who hasn't started) and one button. Nothing is lost by
// starting later: the route reads the map marks and the story as they are.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useT } from '@/lib/lang';
import { currentProfile, FRESH, saveProfile } from '@/lib/profile';
import { startTracker, useRoute } from '@/lib/tracker';
import { minutesText, st as bits } from '@/route/bits';
import { Icon, type IconName } from '@/ui/Icon';
import { Body, Button, Hero, Screen } from '@/ui/kit';
import { display } from '@/ui/kit';
import { color, font } from '@/ui/theme';

export default function StartRoute() {
  const t = useT();
  const r = useRoute();
  const m = r.nextMission;
  const p = currentProfile();
  const total = r.route.stages.reduce((s, g) => s + g.minutes, 0);
  const places = r.steps.filter((s) => s.type === 'sweep').reduce((n, s) => n + s.stops!.length, 0);
  const [pick, setPick] = useState<number | null>(null);
  const missions = [...r.mission.values()];
  const setDone = (n: number) => { if (p) saveProfile({ ...p, done: n }); setPick(null); };
  const go = () => { startTracker(); router.replace('/ruta'); };
  const points: [IconName, string][] = [
    ['flag', t('Acción tras acción: la siguiente misión y, en cada zona, lo que hay que recoger, ya ordenado para no dar vueltas.')],
    ['map', t('Cada paso con su lugar en el mapa y para qué requisito del 100% cuenta.')],
    ['check', t('Marcas lo que ya hiciste y la ruta avanza. Sin conectarse a tu consola: tú llevas el ritmo.')],
  ];
  const hero = (
    <Hero scene="sunset" height={300}>
      <Text style={bits.overline}>{t('Nuevo')}</Text>
      <Text style={display.title}>{t('Tu ruta al 100%')}</Text>
      <Body muted>{t('{a} lugares en 7 etapas, unas {b} de juego.', { a: places.toLocaleString('en-US'), b: minutesText(total).replace(/ \d+ min$/, '') })}</Body>
    </Hero>
  );
  return (
    <Screen hero={hero}>
      <View style={bits.card}>
        {points.map(([icon, text]) => (
          <View key={icon} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4 }}>
            <View style={st.icon}><Icon name={icon} size={18} color={color.primary} /></View>
            <Body style={{ flex: 1 }}>{text}</Body>
          </View>
        ))}
      </View>
      <View style={bits.card}>
        <Text style={bits.overline}>{t('Empiezas en')}</Text>
        <Text style={st.where}>{m ? (m.order === 1 && m.chapter === 1 ? t('El prólogo, capítulo 1') : `${m.title} · ${t('capítulo {a}', { a: m.chapter })}`) : t('Después de la historia')}</Text>
        <Text style={bits.sub}>
          {FRESH && p ? t('Es la misión que nos dijiste al entrar. Lo que ya marcaste en el mapa cuenta desde ya.') : t('Sigue la partida de la demo.')}
        </Text>
      </View>
      <Button onPress={go}>{t('Empezar mi ruta')}</Button>
      {FRESH && p && pick === null && <Button ghost onPress={() => setPick(m?.chapter ?? 1)}>{t('Voy en otra misión')}</Button>}
      {FRESH && p && pick !== null && (
        <View style={bits.card}>
          <Text style={bits.overline}>{t('¿En qué capítulo vas?')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            <Pressable onPress={() => setDone(0)} style={st.chip} accessibilityRole="button"><Text style={st.chipText}>{t('Aún no empiezo')}</Text></Pressable>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable key={n} onPress={() => setPick(n)} style={[st.chip, pick === n && st.chipOn]} accessibilityRole="button" accessibilityState={{ selected: pick === n }}>
                <Text style={[st.chipText, pick === n && { color: color.onAction }]}>{t('Cap. {a}', { a: n })}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={bits.sub}>{t('Solo te mostramos los nombres del capítulo que elijas, para no adelantarte nada.')}</Text>
          {missions.filter((x) => x.chapter === pick).map((x) => (
            <Pressable key={x.id} onPress={() => setDone(missions.indexOf(x))} style={({ pressed }) => [st.mrow, pressed && { opacity: 0.8 }]} accessibilityRole="button">
              <Text style={bits.title} numberOfLines={1}>{x.title}</Text>
              <Icon name="chev" size={14} color={color.textSubtle} />
            </Pressable>
          ))}
        </View>
      )}
      <Text style={[bits.sub, { textAlign: 'center' }]}>{t('El orden y los tiempos son una sugerencia de la app; las ubicaciones son las del juego (gta6map.io).')}</Text>
    </Screen>
  );
}

const st = StyleSheet.create({
  icon: { width: 34, height: 34, borderRadius: 12, backgroundColor: 'rgba(255,173,54,0.14)', alignItems: 'center', justifyContent: 'center' },
  chip: { borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 8, minHeight: 38, justifyContent: 'center' },
  chipOn: { backgroundColor: color.primary, borderColor: color.primary },
  chipText: { fontFamily: font.bold, fontSize: 13, color: color.textMuted },
  mrow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)' },
  where: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 25, color: color.text },
});
