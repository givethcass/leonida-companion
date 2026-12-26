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
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ClockProvider } from '@/lib/clock';
import { LangProvider } from '@/lib/lang';
import { LayoutRoot } from '@/ui/layout';
import { color } from '@/ui/theme';

// Expo Router reports zero safe-area insets on the web. The installed phone build runs edge to edge under the
// status bar and above the home bar, so on the web the app measures them itself (CSS env(), zero elsewhere).
const Insets = Platform.OS === 'web' ? SafeAreaProvider : View;

export default function RootLayout() {
  const [loaded] = useFonts({ InterTight_400Regular, InterTight_500Medium, InterTight_600SemiBold, InterTight_700Bold, InterTight_800ExtraBold, InterTight_900Black, InterTight_800ExtraBold_Italic, InterTight_900Black_Italic });
  if (!loaded) return <View style={{ flex: 1, backgroundColor: color.bg }} />;
  return (
    <LayoutRoot>
      <Insets style={{ flex: 1 }}>
      <LangProvider>
        <ClockProvider>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="reloj" options={{ presentation: 'modal' }} />
            <Stack.Screen name="bienvenida" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
        </ClockProvider>
      </LangProvider>
      </Insets>
    </LayoutRoot>
  );
}
