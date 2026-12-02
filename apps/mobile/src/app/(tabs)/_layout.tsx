import { Tabs } from 'expo-router';
import { useT } from '@/lib/lang';
import { Icon, type IconName } from '@/ui/Icon';
import { useLayout } from '@/ui/layout';
import { color, font } from '@/ui/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Inicio', icon: 'home' },
  { name: 'noticias', title: 'Noticias', icon: 'news' },
  { name: 'mapa', title: 'Mapa', icon: 'map' },
  { name: 'historia', title: 'Historia', icon: 'story' },
  { name: 'comunidad', title: 'Comunidad', icon: 'social' },
];

export default function TabsLayout() {
  const t = useT();
  const { wide } = useLayout();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarLabelPosition: wide ? 'beside-icon' : 'below-icon',
        tabBarActiveTintColor: color.primary,
        tabBarInactiveTintColor: color.textSubtle,
        tabBarStyle: { backgroundColor: '#140E19', borderTopColor: 'rgba(255,255,255,0.08)', height: wide ? 64 : 78, paddingTop: 6, paddingBottom: wide ? 6 : 20 },
        tabBarLabelStyle: { fontFamily: font.bold, fontSize: 11, letterSpacing: 0.3, textTransform: 'uppercase' },
        sceneStyle: { backgroundColor: color.bg },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen key={tab.name} name={tab.name} options={{ title: t(tab.title), tabBarIcon: ({ color: c }) => <Icon name={tab.icon} color={String(c)} /> }} />
      ))}
    </Tabs>
  );
}
