import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { colors, radius, type } from '../theme';

type Props = {
  onBack: () => void;
};

export function QuickAddScreen({ onBack }: Props) {
  return (
    <Screen>
      <Header title="Quick-add" onBack={onBack} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <View style={styles.pin}>
            <View style={styles.pinHole} />
          </View>
          <Text style={styles.heroTitle}>Pin dropped here</Text>
          <Text style={styles.heroPlace}>Current location · Memphis, TN</Text>
          <Text style={styles.heroMeta}>Radius starts at 1 mile. You can change it later.</Text>
        </View>

        <Text style={styles.label}>Reminder</Text>
        <View style={styles.box}>
          <Text style={styles.placeholder}>What should I remember when I get here?</Text>
          <Text style={styles.typed}>Pick up the alignment quote at the desk.</Text>
        </View>

        <Pressable style={styles.save}>
          <Text style={styles.saveText}>Save reminder</Text>
        </Pressable>
        <Pressable style={styles.cancel} onPress={onBack}>
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  hero: {
    alignItems: 'center',
    backgroundColor: colors.navyCard,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingVertical: 22,
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  pin: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.pin,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: '#FFD0D4',
  },
  pinHole: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.navy,
  },
  heroTitle: {
    color: colors.text,
    fontSize: 26,
    fontWeight: '800',
  },
  heroPlace: {
    marginTop: 6,
    color: colors.glow,
    fontSize: type.body,
    fontWeight: '700',
  },
  heroMeta: {
    marginTop: 8,
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
    textAlign: 'center',
  },
  label: {
    color: colors.textMuted,
    fontSize: type.label,
    fontWeight: '700',
    marginBottom: 8,
  },
  box: {
    minHeight: 160,
    borderRadius: 16,
    backgroundColor: colors.navyCard,
    borderWidth: 1.5,
    borderColor: colors.glowMid,
    padding: 16,
    marginBottom: 18,
  },
  placeholder: {
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
    marginBottom: 10,
  },
  typed: {
    color: colors.text,
    fontSize: type.reminder,
    fontWeight: '700',
    lineHeight: 30,
  },
  save: {
    minHeight: 64,
    borderRadius: radius.button,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: colors.navyDeep,
    fontSize: type.button,
    fontWeight: '800',
  },
  cancel: {
    marginTop: 12,
    minHeight: 56,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '800',
  },
});
