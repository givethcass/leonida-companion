import { Redirect, Tabs } from 'expo-router';
import { View } from 'react-native';
import { useT } from '@/lib/lang';
import { useProfile } from '@/lib/profile';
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
  // The installable app opens on its first-run setup until the player has been through it (or skipped it).
  const { ready, needsSetup } = useProfile();
  if (!ready) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  if (needsSetup) return <Redirect href="/bienvenida" />;
  return (
    <Tabs tabBar={(props) => <TabBar {...props} icons={ICONS} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: color.bg } }}>
      {TABS.map((tab) => <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.title) }} />)}
    </Tabs>
  );
}
