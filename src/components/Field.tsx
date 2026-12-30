import { StyleSheet, Text, TextInput, View } from 'react-native';
import { colors, type } from '../theme';

type Props = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  onSubmitEditing?: () => void;
  keyboardType?: 'default' | 'email-address' | 'numeric';
};

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  onSubmitEditing,
  keyboardType = 'default',
}: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        onSubmitEditing={onSubmitEditing}
        keyboardType={keyboardType}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType={onSubmitEditing ? 'search' : 'done'}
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
