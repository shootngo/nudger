import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, radius, type } from '../theme';

type Props = {
  label: string;
  onPress?: () => void;
  tone?: 'glow' | 'plain' | 'danger';
};

export function PrimaryButton({ label, onPress, tone = 'glow' }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.button, tone === 'plain' && styles.plain, tone === 'danger' && styles.danger]}>
      <Text style={[styles.label, tone !== 'glow' && styles.light]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 60,
    borderRadius: radius.button,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  plain: {
    backgroundColor: colors.navyCard,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  danger: {
    backgroundColor: colors.pinDeep,
  },
  label: {
    color: colors.navyDeep,
    fontSize: type.button,
    fontWeight: '800',
  },
  light: { color: colors.text },
});
