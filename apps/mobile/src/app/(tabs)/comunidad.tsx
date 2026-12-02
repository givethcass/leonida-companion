// Comunidad: a first version centered on Online. Photos, challenges and creators arrive in week 3.
import { useState } from 'react';
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Home } from '@/api/types';
import { useClock } from '@/lib/clock';
import { longDate } from '@/lib/format';
import { useLang } from '@/lib/lang';
import { Sky } from '@/ui/Art';
import { Body, Button, Card, Pill, Screen } from '@/ui/kit';
import { color, type } from '@/ui/theme';

export default function SocialScreen() {
  const { t, lang } = useLang();
  const { now } = useClock();
  const { online } = api.get<Home>('/home', { at: now });
  const [notify, setNotify] = useState(false);
  return (
    <Screen title={t('Comunidad')}>
      <Card style={{ padding: 0, overflow: 'hidden', borderWidth: 1, borderColor: color.highlight }}>
        <Sky height={130} seed={5} />
        <View style={{ padding: 14, gap: 8 }}>
          <Pill tone="pink">{online.live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
          <Text style={type.headline}>Online · Leonida</Text>
          <Body muted>
            {online.live ? t('Crews, negocios compartidos y eventos semanales. Esta parte de la demo es hipotética.')
              : online.announced ? t('Llega el {a}. Esta fecha es hipotética, solo para la demo.', { a: longDate(online.day, lang) })
              : t('Rockstar no ha anunciado fecha. Te avisamos en cuanto haya noticias.')}
          </Body>
          {!online.live && (notify ? <Pill tone="green">{t('Te avisaremos')}</Pill> : <Button onPress={() => setNotify(true)}>{t('Avísame cuando llegue')}</Button>)}
        </View>
      </Card>
      <Card><Body muted>{t('Fotos, retos semanales y creadores llegan en la semana 3.')}</Body></Card>
    </Screen>
  );
}
