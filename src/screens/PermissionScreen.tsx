import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';

export function PermissionScreen() {
  const { finishPermissions } = useNudger();
  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.title}>Location for reminders</Text>
        <Text style={styles.bodyText}>
          Nudger uses the phone’s low-power geofence, not constant GPS, to pop up a reminder when you enter a pin’s radius.
        </Text>
        <Text style={styles.bodyText}>
          Android asks twice. First allow location while using the app. Then allow it all the time, so a reminder can arrive with the screen off.
        </Text>
        <Text style={styles.bodyText}>
          Trail recording uses a steady notification while you walk, so the path keeps recording if the screen turns off.
        </Text>
        <Text style={styles.bodyText}>
          Pins, notes, and trails stay on this phone. No account is required.
        </Text>
        <View style={styles.gap} />
        <PrimaryButton label="Continue" onPress={() => void finishPermissions()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { padding: 20, paddingBottom: 32 },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 14,
  },
  bodyText: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: 12,
  },
  gap: { height: 8 },
});
