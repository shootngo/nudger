import { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ArrivalOverlay } from './src/screens/ArrivalOverlay';
import { HomeScreen, AppScreen } from './src/screens/HomeScreen';
import { MaintenanceScreen } from './src/screens/MaintenanceScreen';
import { MapScreen } from './src/screens/MapScreen';
import { PermissionScreen } from './src/screens/PermissionScreen';
import { QuickAddScreen } from './src/screens/QuickAddScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { TrailScreen } from './src/screens/TrailScreen';
import { NudgerProvider, useNudger } from './src/NudgerContext';
import { colors } from './src/theme';
import { Pin } from './src/types';

type ScreenName = 'home' | AppScreen | 'arrival';

function screenFromQuery(): ScreenName {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'home';
  const value = new URLSearchParams(window.location.search).get('screen');
  if (
    value === 'map' ||
    value === 'quick' ||
    value === 'reminders' ||
    value === 'maintenance' ||
    value === 'trail' ||
    value === 'arrival'
  ) {
    return value;
  }
  return 'home';
}

function Root() {
  const { ready, permissionsDone, pins, notes } = useNudger();
  const initial = useMemo(() => screenFromQuery(), []);
  const [screen, setScreen] = useState<ScreenName>(initial);
  const [editing, setEditing] = useState<Pin | null>(null);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.glow} />
      </View>
    );
  }

  if (!permissionsDone) return <PermissionScreen />;

  const arrivalPin = pins.find((pin) => pin.enabled) ?? pins[0];
  const openNotes = arrivalPin
    ? notes.filter((note) => note.pinId === arrivalPin.id && note.status === 'open')
    : [];

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {screen === 'home' || screen === 'arrival' ? <HomeScreen onOpen={setScreen} /> : null}
      {screen === 'map' ? (
        <MapScreen
          editing={editing}
          onBack={() => {
            const next = editing ? 'reminders' : 'home';
            setEditing(null);
            setScreen(next);
          }}
        />
      ) : null}
      {screen === 'quick' ? <QuickAddScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'reminders' ? (
        <RemindersScreen
          onBack={() => setScreen('home')}
          onEdit={(pin) => {
            setEditing(pin);
            setScreen('map');
          }}
        />
      ) : null}
      {screen === 'maintenance' ? <MaintenanceScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'trail' ? <TrailScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'arrival' && arrivalPin ? (
        <View style={styles.arrival}>
          <View style={styles.arrivalCard}>
            <Text style={styles.kicker}>Arrived · notification</Text>
            <Text style={styles.title}>{arrivalPin.name}</Text>
            <Text style={styles.reminder}>{arrivalPin.reminder}</Text>
            {openNotes.map((note) => (
              <Text key={note.id} style={styles.note}>
                · {note.title}
              </Text>
            ))}
          </View>
        </View>
      ) : (
        <ArrivalOverlay />
      )}
    </View>
  );
}

export default function App() {
  return (
    <NudgerProvider>
      <Root />
    </NudgerProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.navy },
  center: { flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  arrival: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    padding: 16,
  },
  arrivalCard: {
    backgroundColor: colors.sheet,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.glow,
    padding: 18,
    gap: 8,
  },
  kicker: { color: colors.glow, fontWeight: '800' },
  title: { color: colors.text, fontSize: 26, fontWeight: '800' },
  reminder: { color: colors.text, fontSize: 20, fontWeight: '700', lineHeight: 28 },
  note: { color: colors.text, fontWeight: '700' },
});
