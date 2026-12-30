import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { newId } from '../geo';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';

type Props = { onBack: () => void };

export function QuickAddScreen({ onBack }: Props) {
  const { here, refreshLocation, upsertPin } = useNudger();
  const [reminder, setReminder] = useState('');
  const [status, setStatus] = useState(here ? 'Pin will drop at your current location.' : 'Finding your location…');

  const save = async () => {
    const place = here ?? (await refreshLocation());
    if (!place) {
      setStatus('Location permission is needed to drop a pin here.');
      return;
    }
    await upsertPin({
      id: newId('pin'),
      name: 'Current location',
      latitude: place.latitude,
      longitude: place.longitude,
      radiusMiles: 1,
      reminder: reminder.trim() || 'Reminder',
      enabled: true,
      notifyOnLeave: false,
      createdAt: new Date().toISOString(),
    });
    onBack();
  };

  return (
    <Screen>
      <Header title="Quick-add" onBack={onBack} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Pin dropped here</Text>
          <Text style={styles.heroPlace}>Current location · 1 mile radius</Text>
          <Text style={styles.heroMeta}>{status}</Text>
        </View>
        <Field
          label="Reminder"
          value={reminder}
          onChangeText={setReminder}
          placeholder="What should I remember when I get here?"
          multiline
        />
        <PrimaryButton label="Save reminder" onPress={() => void save()} />
        <View style={{ height: 12 }} />
        <PrimaryButton label="Cancel" tone="plain" onPress={onBack} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1, paddingHorizontal: 18, paddingBottom: 18 },
  hero: {
    backgroundColor: colors.navyCard,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 18,
    marginBottom: 16,
  },
  heroTitle: { color: colors.text, fontSize: 26, fontWeight: '800' },
  heroPlace: { marginTop: 6, color: colors.glow, fontSize: type.body, fontWeight: '700' },
  heroMeta: { marginTop: 8, color: colors.textMuted, fontSize: type.caption, fontWeight: '600' },
});
