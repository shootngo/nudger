import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, type } from '../theme';

type Props = {
  label: string;
  hint?: string;
  accent?: boolean;
  onPress?: () => void;
};

export function BigButton({ label, hint, accent, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        accent ? styles.accent : styles.plain,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.copy}>
        <Text style={[styles.label, accent && styles.accentLabel]}>{label}</Text>
        {hint ? <Text style={[styles.hint, accent && styles.accentHint]}>{hint}</Text> : null}
      </View>
      <Text style={[styles.chevron, accent && styles.accentLabel]}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 88,
    borderRadius: radius.button,
    paddingHorizontal: 20,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1.5,
  },
  plain: {
    backgroundColor: colors.navyCard,
    borderColor: colors.line,
  },
  accent: {
    backgroundColor: colors.glow,
    borderColor: '#9AF3FF',
  },
  pressed: {
    opacity: 0.86,
  },
  copy: {
    flex: 1,
    paddingRight: 12,
  },
  label: {
    color: colors.text,
    fontSize: type.button,
    fontWeight: '800',
  },
  accentLabel: {
    color: colors.navyDeep,
  },
  hint: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
  },
  accentHint: {
    color: '#0A3A4A',
  },
  chevron: {
    color: colors.glow,
    fontSize: 32,
    fontWeight: '300',
    lineHeight: 34,
  },
});
