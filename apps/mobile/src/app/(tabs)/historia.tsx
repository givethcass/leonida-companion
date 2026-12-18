// Mi historia: the player's whole game in one place. A summary on top, then six sections: the story by
// chapter, Jason vs Lucia, side missions, 100%, trophies and the garage. The spoiler shield is on by default.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { api } from '@/api/client';
import type { Chapter, Character, Completion, GarageEntry, Mission, Place, Player, Property, Region, SideLine, Trophy, Vehicle } from '@/api/types';
import { useT } from '@/lib/lang';
import { Reveal, Ring } from '@/ui/fx';
import type { IconName } from '@/ui/Icon';
import { Screen } from '@/ui/kit';
import { color, font } from '@/ui/theme';
import { Kpi, ShieldToggle, Tabs } from '@/story/bits';
import { CompletionTab } from '@/story/CompletionTab';
import { GarageTab } from '@/story/GarageTab';
import { PeopleTab } from '@/story/PeopleTab';
import { SideTab } from '@/story/SideTab';
import { StoryTab } from '@/story/StoryTab';
import { TrophiesTab } from '@/story/TrophiesTab';

type Section = 'story' | 'people' | 'side' | 'completion' | 'trophies' | 'garage';
const SECTIONS: { id: Section; label: string; icon: IconName }[] = [
  { id: 'story', label: 'Historia', icon: 'news' }, { id: 'people', label: 'Jason y Lucia', icon: 'person' },
  { id: 'side', label: 'Secundarias', icon: 'flag' }, { id: 'completion', label: '100%', icon: 'percent' },
  { id: 'trophies', label: 'Trofeos', icon: 'trophy' }, { id: 'garage', label: 'Garaje', icon: 'car' },
];
const isSection = (s: unknown): s is Section => SECTIONS.some((x) => x.id === s);

export default function StoryScreen() {
  const t = useT();
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const [section, setSection] = useState<Section>(isSection(tab) ? tab : 'story');
  useEffect(() => { if (isSection(tab)) setSection(tab); }, [tab]);
  const [shield, setShield] = useState(true);

  const p = api.get<Player>('/me');
  const missions = api.get<Mission[]>('/story/missions');
  const chapters = api.get<Chapter[]>('/story/chapters');
  const trophies = api.get<Trophy[]>('/me/trophies');
  const done = missions.filter((m) => m.status === 'done').length;

  return (
    <Screen title={t('Mi historia')}>
      <Reveal>
        <View style={st.summary}>
          <Ring value={p.storyPercent / 100} size={108} stroke={10} label={t('Historia')} />
          <View style={{ flex: 1, gap: 10 }}>
            <Text style={st.tag}>{p.gamertag} · {p.platform} · {t(p.edition === 'ultimate' ? 'Ultimate' : 'Estándar')}</Text>
            <View style={{ flexDirection: 'row', gap: 18, flexWrap: 'wrap' }}>
              <Kpi value={done} format={(n) => `${Math.round(n)}/${missions.length}`} label={t('Misiones')} />
              <Kpi value={p.trophies.earned} format={(n) => `${Math.round(n)}/${p.trophies.total}`} label={t('Trofeos')} />
            </View>
            <View style={{ flexDirection: 'row', gap: 18, flexWrap: 'wrap' }}>
              <Kpi value={p.completionPercent} format={(n) => `${Math.round(n)}%`} label="100%" tint={color.primary} />
              <Kpi value={p.playtimeHours} format={(n) => t('{a} h', { a: Math.round(n) })} label={t('Jugado')} />
            </View>
          </View>
        </View>
      </Reveal>

      <Tabs value={section} options={SECTIONS.map((s) => ({ ...s, label: t(s.label) }))} onChange={setSection} />
      {(section === 'story' || section === 'trophies') && <ShieldToggle on={shield} onChange={setShield} />}

      {section === 'story' && <StoryTab chapters={chapters} missions={missions} trophies={trophies} shield={shield} />}
      {section === 'people' && <PeopleTab player={p} missions={missions} characters={api.get<Character[]>('/story/characters')} />}
      {section === 'side' && <SideTab lines={api.get<SideLine[]>('/story/side-missions')} trophies={trophies} />}
      {section === 'completion' && <CompletionTab completion={api.get<Completion>('/me/completion')} />}
      {section === 'trophies' && <TrophiesTab trophies={trophies} shield={shield} />}
      {section === 'garage' && (
        <GarageTab garage={api.get<GarageEntry[]>('/me/garage')} vehicles={api.get<Vehicle[]>('/vehicles')} properties={api.get<Property[]>('/properties')}
          places={api.get<Place[]>('/map/places')} regions={api.get<Region[]>('/map/regions')} trophies={trophies} />
      )}
    </Screen>
  );
}

const st = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', gap: 18, padding: 18, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  tag: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 0.8, textTransform: 'uppercase', color: color.primary },
});
