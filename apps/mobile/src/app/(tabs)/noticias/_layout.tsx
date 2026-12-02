import { Stack } from 'expo-router';
import { color } from '@/ui/theme';

export default function NewsLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.bg } }} />;
}
