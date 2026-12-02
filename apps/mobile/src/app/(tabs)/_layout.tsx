import { Tabs } from 'expo-router';
import { useT } from '@/lib/lang';
import type { IconName } from '@/ui/Icon';
import { TabBar } from '@/ui/TabBar';
import { color } from '@/ui/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Inicio', icon: 'home' },
  { name: 'noticias', title: 'Noticias', icon: 'news' },
  { name: 'mapa', title: 'Mapa', icon: 'map' },
  { name: 'historia', title: 'Historia', icon: 'story' },
  { name: 'comunidad', title: 'Comunidad', icon: 'social' },
];
const ICONS = Object.fromEntries(TABS.map((t) => [t.name, t.icon])) as Record<string, IconName>;

export default function TabsLayout() {
  const t = useT();
  return (
    <Tabs tabBar={(props) => <TabBar {...props} icons={ICONS} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      {TABS.map((tab) => <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.title) }} />)}
    </Tabs>
  );
}
