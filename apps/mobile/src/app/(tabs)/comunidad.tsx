// Comunidad: a first version centered on Online, with the city at night as its cover.
// Photos, challenges and creators arrive in week 3.
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { api } from '@/api/client';
import type { Home } from '@/api/types';
import { useClock } from '@/lib/clock';
import { longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { GradientTitle, Reveal } from '@/ui/fx';
import { Body, Button, Card, Pill, Screen } from '@/ui/kit';
import { Scene } from '@/ui/Scene';
import { SponsorAd } from '@/ui/Sponsor';
import { color } from '@/ui/theme';

export default function SocialScreen() {
  const { t, lang } = useLang();
  const { now } = useClock();
  const { online, sponsor } = api.get<Home>('/home', { at: now });
  const [notify, setNotify] = useState(false);
  return (
    <Screen title={t('Comunidad')}>
      <Reveal>
        <View style={st.online}>
          <Scene name="online" height={260} radius={0} />
          <View style={st.over}>
            <Pill tone="pink">{online.live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
            <GradientTitle size={36}>ONLINE · LEONIDA</GradientTitle>
          </View>
          <View style={{ padding: 16, gap: 12 }}>
            <Body style={{ color: color.textMuted }}>
              {online.live ? t('Crews, negocios compartidos y eventos semanales. Esta parte de la demo es hipotética.')
                : online.announced ? t('Llega el {a}. Esta fecha es hipotética, solo para la demo.', { a: longDate(online.day, lang) })
                : t('Rockstar no ha anunciado fecha. Te avisamos en cuanto haya noticias.')}
            </Body>
            {!online.live && (notify ? <Pill tone="green">{t('Te avisaremos')}</Pill> : <Button onPress={() => setNotify(true)}>{t('Avísame cuando llegue')}</Button>)}
          </View>
        </View>
      </Reveal>
      <Reveal delay={120}>
        <Card><Body muted>{t('Fotos, retos semanales y creadores llegan en la semana 3.')}</Body></Card>
      </Reveal>
      <Reveal delay={200}>
        <SponsorAd sponsor={sponsor} />
      </Reveal>
    </Screen>
  );
}

const st = StyleSheet.create({
  online: { borderRadius: 22, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,143,184,0.55)' },
  over: { position: 'absolute', left: 16, right: 16, top: 180, gap: 6 },
});
