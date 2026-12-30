import { useMemo, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ArrivalScreen } from './src/screens/ArrivalScreen';
import { HomeScreen } from './src/screens/HomeScreen';
import { MaintenanceScreen } from './src/screens/MaintenanceScreen';
import { MapScreen } from './src/screens/MapScreen';
import { QuickAddScreen } from './src/screens/QuickAddScreen';
import { RemindersScreen } from './src/screens/RemindersScreen';
import { colors } from './src/theme';

type ScreenName = 'home' | 'map' | 'quick' | 'reminders' | 'maintenance' | 'arrival';

function screenFromQuery(): ScreenName {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'home';
  const value = new URLSearchParams(window.location.search).get('screen');
  if (
    value === 'map' ||
    value === 'quick' ||
    value === 'reminders' ||
    value === 'maintenance' ||
    value === 'arrival'
  ) {
    return value;
  }
  return 'home';
}

export default function App() {
  const initial = useMemo(() => screenFromQuery(), []);
  const [screen, setScreen] = useState<ScreenName>(initial);

  return (
    <View style={styles.screen}>
      <StatusBar style="light" />
      {screen === 'home' ? <HomeScreen onOpen={setScreen} /> : null}
      {screen === 'map' ? <MapScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'quick' ? <QuickAddScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'reminders' ? <RemindersScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'maintenance' ? <MaintenanceScreen onBack={() => setScreen('home')} /> : null}
      {screen === 'arrival' ? <ArrivalScreen onBack={() => setScreen('home')} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.navy,
  },
});
