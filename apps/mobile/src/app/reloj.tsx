// Reloj de demo: jump between the three moments that tell the story.
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { MOMENTS, useClock } from '@/lib/clock';
import { longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { Icon } from '@/ui/Icon';
import { Body, Screen } from '@/ui/kit';
import { color, radius, type } from '@/ui/theme';

const NOTES: Record<string, string> = {
  launch: 'El juego acaba de salir. Pocas noticias y nada pendiente todavía.',
  today: 'Doce días después: historia al 68%, parches y la primera semana de comunidad.',
  online: 'Momento hipotético: Online ya está disponible y aparece en Inicio y Comunidad.',
};

export default function ClockScreen() {
  const { t, lang } = useLang();
  const { now, setNow } = useClock();
  return (
    <Screen back title={t('Reloj de demo')}>
      <Body muted>{t('Mueve la fecha y toda la app cambia con ella.')}</Body>
      {MOMENTS.map((m) => {
        const on = m.at === now;
        return (
          <Pressable key={m.id} onPress={() => { setNow(m.at); router.back(); }} accessibilityRole="radio" accessibilityState={{ checked: on }}
            style={{ borderRadius: radius.md, padding: 14, gap: 4, backgroundColor: on ? 'rgba(255,173,54,0.16)' : 'rgba(255,255,255,0.08)', borderWidth: 1.5, borderColor: on ? color.primary : 'transparent' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={type.bodyStrong}>{t(m.label)}</Text>
              {on && <Icon name="check" size={18} color={color.primary} />}
            </View>
            <Body muted style={{ fontSize: 12 }}>{longDate(m.at, lang)}</Body>
            <Body>{t(NOTES[m.id])}</Body>
          </Pressable>
        );
      })}
    </Screen>
  );
}
