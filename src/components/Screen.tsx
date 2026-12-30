import { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

function screenshotInset(edge: 'top' | 'bottom', fallback: number): number {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return fallback;
  if (new URLSearchParams(window.location.search).get('safe') !== '1') return fallback;
  return edge === 'top' ? 48 : 24;
}

export function Screen({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: screenshotInset('top', insets.top),
          paddingBottom: screenshotInset('bottom', insets.bottom),
        },
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.navy,
  },
});
