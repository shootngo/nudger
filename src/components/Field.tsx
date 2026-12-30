import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, type } from '../theme';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
};

export function Field({ label, value, onChangeText, placeholder, multiline }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        style={[styles.input, multiline && styles.multi]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 12 },
  label: {
    color: colors.textMuted,
    fontSize: type.label,
    fontWeight: '700',
    marginBottom: 6,
  },
  input: {
    minHeight: 52,
    borderRadius: 12,
    backgroundColor: colors.navyCard,
    borderWidth: 1.5,
    borderColor: colors.line,
    color: colors.text,
    fontSize: type.body,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  multi: { minHeight: 96, textAlignVertical: 'top' },
});
