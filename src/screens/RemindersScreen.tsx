import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { confirmDelete } from '../confirm';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';
import { Pin } from '../types';

type Props = {
  onBack: () => void;
  onEdit: (pin: Pin) => void;
};

export function RemindersScreen({ onBack, onEdit }: Props) {
  const { pins, upsertPin, deletePin } = useNudger();

  return (
    <Screen>
      <Header title="Reminders" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
        {pins.length === 0 ? <Text style={styles.empty}>No pins yet. Drop one on the map or use Quick-add.</Text> : null}
        {pins.map((pin) => (
          <View key={pin.id} style={[styles.card, !pin.enabled && styles.cardOff]}>
            <View style={styles.top}>
              <View style={styles.titleBlock}>
                <Text style={styles.name}>{pin.name}</Text>
                <Text style={styles.place}>
                  {pin.radiusMiles} mi{pin.notifyOnLeave ? ' · also on leave' : ''}
                </Text>
              </View>
              <Pressable
                onPress={() => void upsertPin({ ...pin, enabled: !pin.enabled })}
                style={[styles.toggle, pin.enabled ? styles.toggleOn : styles.toggleOff]}
              >
                <Text style={[styles.toggleText, pin.enabled ? styles.toggleTextOn : styles.toggleTextOff]}>
                  {pin.enabled ? 'On' : 'Off'}
                </Text>
              </Pressable>
            </View>
            <Text style={styles.reminder}>{pin.reminder || 'No reminder text'}</Text>
            <View style={styles.actions}>
              <Pressable onPress={() => onEdit(pin)}>
                <Text style={styles.action}>Edit</Text>
              </Pressable>
              <Pressable onPress={() => confirmDelete('Delete this reminder?', () => void deletePin(pin.id))}>
                <Text style={styles.delete}>Delete</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  empty: { color: colors.textMuted, fontSize: type.body, fontWeight: '600', lineHeight: 24 },
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 16,
  },
  cardOff: { opacity: 0.72 },
  top: { flexDirection: 'row', justifyContent: 'space-between', gap: 10 },
  titleBlock: { flex: 1 },
  name: { color: colors.text, fontSize: 22, fontWeight: '800' },
  place: { marginTop: 3, color: colors.textMuted, fontSize: type.caption, fontWeight: '600' },
  toggle: { minWidth: 64, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  toggleOn: { backgroundColor: 'rgba(60, 224, 255, 0.18)' },
  toggleOff: { backgroundColor: 'rgba(92, 115, 136, 0.28)' },
  toggleText: { fontSize: 16, fontWeight: '800' },
  toggleTextOn: { color: colors.glow },
  toggleTextOff: { color: colors.silver },
  reminder: { marginTop: 12, color: colors.text, fontSize: type.reminder, fontWeight: '700', lineHeight: 28 },
  actions: { marginTop: 14, flexDirection: 'row', gap: 22 },
  action: { color: colors.glow, fontSize: type.body, fontWeight: '800' },
  delete: { color: colors.pin, fontSize: type.body, fontWeight: '800' },
});
