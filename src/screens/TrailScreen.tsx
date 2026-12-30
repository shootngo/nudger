import { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useBackStep } from '../back';
import { confirmDelete } from '../confirm';
import { bearingDegrees, compassLabel, distanceMeters, formatDistance, pathDistanceMeters } from '../geo';
import { StreetMap } from '../map/StreetMap';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';
import { Trail } from '../types';

type Props = { onBack: () => void };

export function TrailScreen({ onBack }: Props) {
  const { trails, activeTrail, here, startTrail, stopTrail, addWaypoint, renameTrail, deleteTrail } = useNudger();
  const [mode, setMode] = useState<'list' | 'record' | 'back' | 'follow'>(activeTrail && !activeTrail.endedAt ? 'record' : 'list');
  const [follow, setFollow] = useState<Trail | null>(null);
  const [renameId, setRenameId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [error, setError] = useState('');
  const stepBack = () => {
    if (mode === 'back') {
      setMode(follow ? 'follow' : 'record');
      return;
    }
    if (mode === 'record' || mode === 'follow') {
      setMode('list');
      return;
    }
    onBack();
  };
  useBackStep(mode !== 'list', stepBack);

  const shown = mode === 'follow' ? follow : activeTrail;
  const start = shown?.points[0] ?? null;
  const live = here ?? shown?.points[shown.points.length - 1] ?? null;

  const back = useMemo(() => {
    if (!start || !live) return null;
    const meters = distanceMeters(live, start);
    const bearing = bearingDegrees(live, start);
    return { meters, bearing, label: compassLabel(bearing) };
  }, [start, live]);

  const markers = useMemo(() => {
    if (!shown) return [];
    const items = [];
    if (start) items.push({ id: 'truck', title: 'Truck', latitude: start.latitude, longitude: start.longitude, kind: 'truck' as const });
    shown.waypoints.forEach((waypoint) => {
      items.push({
        id: waypoint.id,
        title: waypoint.name,
        latitude: waypoint.latitude,
        longitude: waypoint.longitude,
        kind: 'waypoint' as const,
      });
    });
    if (live) items.push({ id: 'live', title: 'You', latitude: live.latitude, longitude: live.longitude, kind: 'live' as const });
    return items;
  }, [shown, start, live]);

  const begin = async () => {
    setError('');
    try {
      await startTrail();
      setMode('record');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start the trail.');
    }
  };

  if (mode === 'record' || mode === 'back' || mode === 'follow') {
    const path = shown?.points ?? [];
    const walked = pathDistanceMeters(path);
    return (
      <Screen>
        <Header title={mode === 'back' ? 'Back to truck' : mode === 'follow' ? shown?.name ?? 'Trail' : 'Trail'} onBack={stepBack} />
        {Platform.OS === 'web' ? (
          <Text style={styles.banner}>On the web, trail recording works only while this page is open.</Text>
        ) : (
          <Text style={styles.banner}>Recording keeps going with the screen off. A notification stays up while the trail is on.</Text>
        )}
        <View style={styles.map}>
          <StreetMap
            center={live ?? start ?? { latitude: 35.117, longitude: -90.025 }}
            zoom={15}
            markers={markers}
            path={path}
          />
        </View>
        <View style={styles.panel}>
          <Text style={styles.stat}>Walked {formatDistance(walked)}</Text>
          {mode === 'back' && back ? (
            <Text style={styles.statBig}>
              {formatDistance(back.meters)} · {back.label} ({Math.round(back.bearing)}°)
            </Text>
          ) : null}
          {mode === 'record' ? (
            <View style={styles.row}>
              <View style={styles.half}>
                <PrimaryButton label="Stand" tone="plain" onPress={() => void addWaypoint('Stand')} />
              </View>
              <View style={styles.half}>
                <PrimaryButton label="Feeder" tone="plain" onPress={() => void addWaypoint('Feeder')} />
              </View>
            </View>
          ) : null}
          {mode === 'record' ? <PrimaryButton label="Back to truck" onPress={() => setMode('back')} /> : null}
          {mode === 'record' ? (
            <PrimaryButton
              label="Stop and save"
              tone="danger"
              onPress={() => {
                void stopTrail().then(() => setMode('list'));
              }}
            />
          ) : null}
          {mode !== 'record' ? <PrimaryButton label="Done" tone="plain" onPress={() => setMode('list')} /> : null}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Trail" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
        {Platform.OS === 'web' ? (
          <Text style={styles.banner}>On the web, trail recording works only while this page is open.</Text>
        ) : null}
        <PrimaryButton label="Start Trail" onPress={() => void begin()} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        {activeTrail && !activeTrail.endedAt ? (
          <PrimaryButton label="Return to recording" tone="plain" onPress={() => setMode('record')} />
        ) : null}
        {trails.map((trail) => (
          <View key={trail.id} style={styles.card}>
            {renameId === trail.id ? (
              <Field label="Trail name" value={renameValue} onChangeText={setRenameValue} />
            ) : (
              <Text style={styles.name}>{trail.name}</Text>
            )}
            <Text style={styles.meta}>
              {new Date(trail.startedAt).toLocaleString()} · {formatDistance(pathDistanceMeters(trail.points))} · {trail.waypoints.length} waypoints
            </Text>
            <View style={styles.actions}>
              <Pressable
                onPress={() => {
                  setFollow(trail);
                  setMode('follow');
                }}
              >
                <Text style={styles.action}>Open</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (renameId === trail.id) {
                    void renameTrail(trail.id, renameValue.trim() || trail.name);
                    setRenameId(null);
                  } else {
                    setRenameId(trail.id);
                    setRenameValue(trail.name);
                  }
                }}
              >
                <Text style={styles.action}>{renameId === trail.id ? 'Save name' : 'Rename'}</Text>
              </Pressable>
              <Pressable onPress={() => confirmDelete('Delete this trail?', () => void deleteTrail(trail.id))}>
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
  list: { padding: 16, gap: 12, paddingBottom: 28 },
  banner: {
    color: colors.glow,
    fontSize: type.caption,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingBottom: 8,
    lineHeight: 20,
  },
  map: { flex: 1, marginHorizontal: 12, borderRadius: 16, overflow: 'hidden', minHeight: 240 },
  panel: { padding: 14, gap: 10 },
  stat: { color: colors.textMuted, fontSize: type.body, fontWeight: '700' },
  statBig: { color: colors.text, fontSize: 26, fontWeight: '800' },
  row: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 16,
  },
  name: { color: colors.text, fontSize: 22, fontWeight: '800' },
  meta: { marginTop: 6, color: colors.textMuted, fontWeight: '600' },
  actions: { marginTop: 12, flexDirection: 'row', gap: 18 },
  action: { color: colors.glow, fontSize: type.body, fontWeight: '800' },
  delete: { color: colors.pin, fontSize: type.body, fontWeight: '800' },
  error: { color: colors.pin, fontWeight: '700' },
});
