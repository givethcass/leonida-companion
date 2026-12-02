// Inicio: where the story stands, both protagonists' money, what is left to find, today's news and a sponsor.
import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Home, Region } from '@/api/types';
import { useClock } from '@/lib/clock';
import { ago, money } from '@/lib/format';
import { useT } from '@/lib/lang';
import { Sky } from '@/ui/Art';
import { Body, Button, Card, Overline, Pill, Progress, Row, Screen, Stat, Strong } from '@/ui/kit';
import { color, type } from '@/ui/theme';

export default function HomeScreen() {
  const t = useT();
  const { now } = useClock();
  const home = api.get<Home>('/home', { at: now });
  const regions = api.get<Region[]>('/map/regions');
  const name = (id: string) => regions.find((r) => r.id === id)!.name;
  const { player: p, currentMission: m } = home;
  const top = home.toFind[0];

  return (
    <Screen>
      <Card onPress={() => router.push('/historia')} label={t('Sigue donde te quedaste')} style={{ padding: 0, overflow: 'hidden', backgroundColor: 'transparent' }}>
        <Sky height={170} />
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: 12 }}>
          <Overline style={{ color: '#FFFFFF' }}>{t('Cap. {a}', { a: m.chapter })} · {t(home.chapterTitle)} · {name(m.region)}</Overline>
          <Text style={[type.headline, { marginTop: 2 }]}>{t('Sigue donde te quedaste')}</Text>
        </View>
      </Card>

      <Card>
        <Row><Overline>{t('Historia')}</Overline><Strong>{p.storyPercent}%</Strong></Row>
        <Progress value={p.storyPercent / 100} />
        <Row><Body muted>{t('Misión actual')}</Body><Strong>{t(m.title)}</Strong></Row>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Stat label="Jason" value={money(p.money.jason)} />
        <Stat label="Lucia" value={money(p.money.lucia)} />
      </View>

      <Card onPress={() => router.push(`/mapa/${top.region}`)} label={t('Te falta en {a}', { a: name(top.region) })}>
        <Overline>{t('Te falta en {a}', { a: name(top.region) })}</Overline>
        <Row><Strong>{t('{a} coleccionables', { a: top.left })}</Strong><Text style={{ color: color.textMuted }}>›</Text></Row>
      </Card>

      <Card onPress={() => router.push(`/noticias/${home.featured.id}`)} label={t(home.featured.title)}>
        <Row><Pill tone="pink">{t('Destacada')}</Pill><Body muted style={{ fontSize: 12 }}>{ago(home.featured.publishedAt, now, t)}</Body></Row>
        <Strong>{t(home.featured.title)}</Strong>
        <Body muted>{t(home.featured.summary)}</Body>
      </Card>

      {home.online.announced && (
        <Card style={{ borderWidth: 1, borderColor: color.highlight }}>
          <Pill tone="pink">{home.online.live ? t('Online ya disponible') : t('Online, próximamente')}</Pill>
          <Strong>Online · Leonida</Strong>
          <Button onPress={() => router.push('/comunidad')}>{home.online.live ? t('Ver Online') : t('Avísame cuando llegue')}</Button>
        </Card>
      )}

      <Card style={{ backgroundColor: 'rgba(255,143,184,0.14)' }}>
        <Row style={{ justifyContent: 'flex-start' }}><Pill>{t('Patrocinado')}</Pill><Strong>{home.sponsor.name}</Strong></Row>
        <Body muted>{t(home.sponsor.line)}</Body>
      </Card>

      <Button onPress={() => router.push('/mapa')}>{t('Abrir el mapa')}</Button>
    </Screen>
  );
}
