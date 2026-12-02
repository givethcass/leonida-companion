// One breakpoint for tablets: from 700 points the content gets wider margins and a readable max width.
// The width is the app's own root, not the window, so the web demo inside a phone frame lays out as a phone.
import { createContext, useContext, useState, type ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';

export const TABLET = 700;

const RootWidth = createContext<number | null>(null);

/** Measures the app root once it lays out and shares that width with useLayout. */
export function LayoutRoot({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState<number | null>(null);
  return (
    <View style={{ flex: 1 }} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
      <RootWidth.Provider value={width}>{children}</RootWidth.Provider>
    </View>
  );
}

export function useLayout() {
  const win = useWindowDimensions().width;
  const width = useContext(RootWidth) ?? win;
  const wide = width >= TABLET;
  return { width, wide, gutter: wide ? 40 : 16, maxWidth: wide ? 900 : 600 };
}
