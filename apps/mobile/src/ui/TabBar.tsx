// Floating pill tab bar: the active tab grows into an amber capsule with its label.
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, Text, View } from 'react-native';
import { Icon, type IconName } from './Icon';
import { color, font } from './theme';

export function TabBar({ state, descriptors, emitter, navigateToTab, insets, icons }: BottomTabBarProps & { icons: Record<string, IconName> }) {
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), alignItems: 'center' }}>
      <View style={{
        flexDirection: 'row', gap: 4, padding: 6, borderRadius: 999, backgroundColor: 'rgba(20,14,25,0.92)',
        borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 18, shadowOffset: { width: 0, height: 10 }, elevation: 12,
      }}>
        {state.routes.map((route, i) => {
          const focused = state.index === i;
          const { options } = descriptors[route.key];
          const label = String(options.title ?? route.name);
          const onPress = () => {
            const e = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !e.defaultPrevented) navigateToTab(route.key);
          };
          return (
            <Pressable key={route.key} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected: focused }} accessibilityLabel={label}
              style={({ pressed }) => ({
                flexDirection: 'row', alignItems: 'center', gap: 6, height: 46, paddingHorizontal: focused ? 16 : 13, borderRadius: 999,
                backgroundColor: focused ? color.action : 'transparent', opacity: pressed ? 0.8 : 1,
              })}>
              <Icon name={icons[route.name]} size={20} color={focused ? color.onAction : color.textSubtle} />
              {focused && <Text style={{ fontFamily: font.extrabold, fontSize: 13, color: color.onAction }}>{label}</Text>}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
