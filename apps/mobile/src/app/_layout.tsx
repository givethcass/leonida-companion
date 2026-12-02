import { InterTight_400Regular } from '@expo-google-fonts/inter-tight/400Regular';
import { InterTight_500Medium } from '@expo-google-fonts/inter-tight/500Medium';
import { InterTight_600SemiBold } from '@expo-google-fonts/inter-tight/600SemiBold';
import { InterTight_700Bold } from '@expo-google-fonts/inter-tight/700Bold';
import { InterTight_800ExtraBold } from '@expo-google-fonts/inter-tight/800ExtraBold';
import { InterTight_900Black } from '@expo-google-fonts/inter-tight/900Black';
import { InterTight_800ExtraBold_Italic } from '@expo-google-fonts/inter-tight/800ExtraBold_Italic';
import { InterTight_900Black_Italic } from '@expo-google-fonts/inter-tight/900Black_Italic';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { ClockProvider } from '@/lib/clock';
import { LangProvider } from '@/lib/lang';
import { LayoutRoot } from '@/ui/layout';
import { color } from '@/ui/theme';

export default function RootLayout() {
  const [loaded] = useFonts({ InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold, InterTight_700Bold, InterTight_800ExtraBold, InterTight_900Black, InterTight_800ExtraBold_Italic, InterTight_900Black_Italic });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  return (
    <LayoutRoot>
      <LangProvider>
        <ClockProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="reloj" options={{ presentation: 'modal' }} />
          </Stack>
        </ClockProvider>
      </LangProvider>
    </LayoutRoot>
  );
}
