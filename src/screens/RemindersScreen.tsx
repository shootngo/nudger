import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { samplePins } from '../sample';
import { colors, type } from '../theme';

type Props = {
  onBack: () => void;
};

export function RemindersScreen({ onBack }: Props) {
  return (
    <Screen>
      <Header title="Reminders" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
        {samplePins.map((pin) => (
          <View key={pin.id} style={[styles.card, !pin.enabled && styles.cardOff]}>
            <View style={styles.top}>
              <View style={styles.titleBlock}>
                <Text style={styles.name}>{pin.name}</Text>
                <Text style={styles.place}>
                  {pin.place} · {pin.radiusMiles} mi
                  {pin.notifyOnLeave ? ' · also on leave' : ''}
                </Text>
              </View>
              <View style={[styles.toggle, pin.enabled ? styles.toggleOn : styles.toggleOff]}>
                <View style={[styles.knob, pin.enabled ? styles.knobOn : styles.knobOff]} />
                <Text style={[styles.toggleText, pin.enabled ? styles.toggleTextOn : styles.toggleTextOff]}>
                  {pin.enabled ? 'On' : 'Off'}
                </Text>
              </View>
            </View>
            <Text style={styles.reminder}>{pin.reminder}</Text>
            <View style={styles.actions}>
              <Text style={styles.action}>Edit</Text>
              <Text style={styles.delete}>Delete</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 16,
  },
  cardOff: {
    opacity: 0.72,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleBlock: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
  },
  place: {
    marginTop: 3,
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
  },
  toggle: {
    minWidth: 74,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toggleOn: {
    backgroundColor: 'rgba(60, 224, 255, 0.18)',
  },
  toggleOff: {
    backgroundColor: 'rgba(92, 115, 136, 0.28)',
  },
  knob: {
    width: 18,
    height: 18,
    borderRadius: 9,
  },
  knobOn: {
    backgroundColor: colors.glow,
  },
  knobOff: {
    backgroundColor: colors.off,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '800',
  },
  toggleTextOn: {
    color: colors.glow,
  },
  toggleTextOff: {
    color: colors.silver,
  },
  reminder: {
    marginTop: 12,
    color: colors.text,
    fontSize: type.reminder,
    fontWeight: '700',
    lineHeight: 28,
  },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 18,
  },
  action: {
    color: colors.glow,
    fontSize: type.body,
    fontWeight: '800',
  },
  delete: {
    color: colors.pin,
    fontSize: type.body,
    fontWeight: '800',
  },
});
