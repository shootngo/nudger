import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/PrimaryButton';
import { useBackStep } from '../back';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';

export function ArrivalOverlay() {
  const { arrival, pins, notes, dismissArrival } = useNudger();
  const insets = useSafeAreaInsets();
  useBackStep(Boolean(arrival), dismissArrival);
  if (!arrival) return null;
  const pin = pins.find((item) => item.id === arrival.pinId);
  if (!pin) return null;
  const openNotes = notes.filter((note) => note.pinId === pin.id && note.status === 'open');

  return (
    <View style={[styles.overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
      <View style={styles.card}>
        <Text style={styles.kicker}>{arrival.kind === 'exit' ? 'Leaving the radius' : 'You are inside the radius'}</Text>
        <Text style={styles.title}>{pin.name}</Text>
        <Text style={styles.reminder}>{pin.reminder}</Text>
        {openNotes.length ? (
          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Open shop notes</Text>
            {openNotes.map((note) => (
              <Text key={note.id} style={styles.note}>· {note.title}</Text>
            ))}
          </View>
        ) : null}
        <PrimaryButton label="Got it" onPress={dismissArrival} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    padding: 16,
  },
  card: {
    backgroundColor: colors.sheet,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.glow,
    padding: 18,
    gap: 10,
  },
  kicker: { color: colors.glow, fontSize: type.label, fontWeight: '800' },
  title: { color: colors.text, fontSize: 28, fontWeight: '800' },
  reminder: { color: colors.text, fontSize: type.reminder, fontWeight: '700', lineHeight: 30 },
  notes: { backgroundColor: colors.navyCard, borderRadius: 14, padding: 12 },
  notesTitle: { color: colors.open, fontWeight: '800', marginBottom: 6 },
  note: { color: colors.text, fontSize: type.body, fontWeight: '700', lineHeight: 26 },
});
