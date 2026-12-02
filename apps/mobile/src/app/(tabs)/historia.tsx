// Mi historia: a first version with progress by chapter. Missions, stats, garage and properties arrive in week 3.
import { Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Mission, Player } from '@/api/types';
import { useT } from '@/lib/lang';
import { Body, Card, Overline, Pill, Progress, Row, Screen, Strong } from '@/ui/kit';
import { color, type } from '@/ui/theme';

export default function StoryScreen() {
  const t = useT();
  const p = api.get<Player>('/me');
  const missions = api.get<Mission[]>('/story/missions');
  const chapters = [...new Set(missions.map((m) => m.chapter))];
  return (
    <Screen title={t('Mi historia')}>
      <Card>
        <Row><Overline>{p.gamertag} · {p.platform}</Overline><Strong>{p.storyPercent}%</Strong></Row>
        <Progress value={p.storyPercent / 100} />
        <Body muted>{t('{a} h', { a: p.playtimeHours })} · {t('{a} misiones completadas', { a: missions.filter((m) => m.status === 'done').length })}</Body>
      </Card>
      {chapters.map((n) => {
        const ms = missions.filter((m) => m.chapter === n);
        const done = ms.filter((m) => m.status === 'done').length;
        const current = ms.some((m) => m.status === 'current');
        return (
          <Card key={n} style={current ? { borderWidth: 1.5, borderColor: color.primary } : done === 0 ? { opacity: 0.55 } : undefined}>
            <Row>
              <View style={{ flex: 1 }}>
                <Overline>{t('Capítulo {a}', { a: n })}</Overline>
                <Text style={[type.bodyStrong, { fontSize: 16 }]}>{chapterTitle(ms, t)}</Text>
              </View>
              {current ? <Pill tone="amber">{t('En curso')}</Pill> : <Strong>{done}/{ms.length}</Strong>}
            </Row>
          </Card>
        );
      })}
    </Screen>
  );
}

const TITLES = ['Golpe de suerte', 'Cuentas pendientes', 'Sal y azúcar', 'Aguas bajas', 'Fuera de temporada', 'Cumbre', 'Puentes largos', 'Ciudad mágica', 'Todo o nada', 'El último atardecer'];
const chapterTitle = (ms: Mission[], t: (s: string) => string) => t(TITLES[ms[0].chapter - 1]);
