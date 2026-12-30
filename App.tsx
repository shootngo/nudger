import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { BackProvider } from './src/back';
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

function queryFlag(name: string): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get(name) === '1';
}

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

function safeMetrics() {
  if (!queryFlag('safe')) return undefined;
  return {
    frame: { x: 0, y: 0, width: 412, height: 915 },
    insets: { top: 48, left: 0, right: 0, bottom: 24 },
  };
}

function Root() {
  const { ready, permissionsDone, pins, notes, arrival, dismissArrival } = useNudger();
  const insets = useSafeAreaInsets();
  const initial = useMemo(() => screenFromQuery(), []);
  const [screen, setScreen] = useState<ScreenName>(initial);
  const [editing, setEditing] = useState<Pin | null>(null);
  const innerBack = useRef<(() => boolean) | null>(null);

  const leaveMap = () => {
    const next = editing ? 'reminders' : 'home';
    setEditing(null);
    setScreen(next);
  };

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen === 'arrival') {
        setScreen('home');
        return true;
      }
      if (arrival) {
        dismissArrival();
        return true;
      }
      if (innerBack.current?.()) return true;
      if (screen === 'map') {
        leaveMap();
        return true;
      }
      if (screen !== 'home') {
        setScreen('home');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [screen, editing, arrival, dismissArrival]);

  if (!ready) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.glow} />
      </View>
    );
  }

  if (!permissionsDone) {
    return (
      <BackProvider handlerRef={innerBack}>
        <PermissionScreen />
      </BackProvider>
    );
  }

  const arrivalPin = pins.find((pin) => pin.enabled) ?? pins[0];
  const openNotes = arrivalPin
    ? notes.filter((note) => note.pinId === arrivalPin.id && note.status === 'open')
    : [];

  return (
    <BackProvider handlerRef={innerBack}>
      <View style={styles.screen}>
        <StatusBar style="light" />
        {queryFlag('safe') ? (
          <View style={[styles.fakeStatus, { height: 48 }]}>
            <Text style={styles.fakeTime}>9:41</Text>
          </View>
        ) : null}
        {screen === 'home' || screen === 'arrival' ? <HomeScreen onOpen={setScreen} /> : null}
        {screen === 'map' ? <MapScreen editing={editing} onBack={leaveMap} /> : null}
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
          <View style={[styles.arrival, { paddingBottom: insets.bottom + 16, paddingTop: insets.top + 16 }]}>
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
    </BackProvider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={safeMetrics()}>
      <NudgerProvider>
        <Root />
      </NudgerProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.navy },
  center: { flex: 1, backgroundColor: colors.navy, alignItems: 'center', justifyContent: 'center' },
  fakeStatus: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: '#040E1C',
  },
  fakeTime: { color: colors.text, fontWeight: '700' },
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
