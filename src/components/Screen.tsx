import { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme';

export function StatusStrip() {
  return (
    <View style={styles.strip}>
      <Text style={styles.time}>9:41</Text>
      <Text style={styles.meta}>Nudger</Text>
    </View>
  );
}

export function Screen({ children }: { children: ReactNode }) {
  return (
    <View style={styles.screen}>
      <StatusStrip />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.navy,
  },
  strip: {
    height: 36,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  time: {
    color: colors.text,
    fontSize: type.caption,
    fontWeight: '700',
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.6,
  },
});
