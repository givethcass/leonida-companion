// One breakpoint for tablets: from 700 points the content gets wider margins and a readable max width.
import { useWindowDimensions } from 'react-native';

export const TABLET = 700;

export function useLayout() {
  const { width } = useWindowDimensions();
  const wide = width >= TABLET;
  return { wide, gutter: wide ? 40 : 16, maxWidth: wide ? 900 : 600 };
}
