import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { useBackStep } from '../back';
import { newId } from '../geo';
import { StreetMap } from '../map/StreetMap';
import { useNudger } from '../NudgerContext';
import { resolveSuggestion, searchAddress, SearchHit, SearchSuggestion, suggestAddresses } from '../search';
import { colors, type } from '../theme';
import { LatLng, Pin } from '../types';
import { milesToMeters } from '../geo';

const PRESETS = [0.25, 0.5, 1, 2, 5];

type Props = {
  onBack: () => void;
  editing?: Pin | null;
};

export function MapScreen({ onBack, editing }: Props) {
  const { pins, here, upsertPin, demo } = useNudger();
  const seed = editing ?? (demo ? pins.find((pin) => pin.id === 'dobbs') ?? pins[0] ?? null : null);
  const [query, setQuery] = useState(seed?.name ? `${seed.name}, Memphis, TN` : '');
  const [searchNote, setSearchNote] = useState('');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const skipSuggest = useRef(false);
  const [draft, setDraft] = useState<LatLng | null>(
    seed ? { latitude: seed.latitude, longitude: seed.longitude } : null,
  );
  const [name, setName] = useState(seed?.name ?? '');
  const [reminder, setReminder] = useState(seed?.reminder ?? '');
  const [radiusMiles, setRadiusMiles] = useState(seed?.radiusMiles ?? 1);
  const [notifyOnLeave, setNotifyOnLeave] = useState(seed?.notifyOnLeave ?? false);
  const [sheet, setSheet] = useState(Boolean(seed));
  const [zoom, setZoom] = useState(seed ? 16 : 13);
  const closeSheetOrLeave = () => {
    if (sheet && !editing) {
      setSheet(false);
      return;
    }
    onBack();
  };
  useBackStep(sheet && !editing, () => setSheet(false));

  const center = draft ?? here ?? { latitude: 35.117, longitude: -90.025 };
  const searchBias = here ?? center;

  useEffect(() => {
    const text = query.trim();
    if (skipSuggest.current) {
      skipSuggest.current = false;
      setSuggestions([]);
      return;
    }
    if (text.length < 3) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      void suggestAddresses(text, searchBias)
        .then((items) => setSuggestions(items))
        .catch(() => setSuggestions([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [query, searchBias.latitude, searchBias.longitude]);

  const markers = useMemo(() => {
    const saved = pins.map((pin) => ({
      id: pin.id,
      title: pin.name,
      latitude: pin.latitude,
      longitude: pin.longitude,
      kind: 'pin' as const,
    }));
    if (draft) saved.push({ id: 'draft', title: name || 'New pin', latitude: draft.latitude, longitude: draft.longitude, kind: 'pin' });
    return saved;
  }, [pins, draft, name]);

  const circles = useMemo(() => {
    const saved = pins.map((pin) => ({
      id: pin.id,
      latitude: pin.latitude,
      longitude: pin.longitude,
      radiusMeters: milesToMeters(pin.radiusMiles),
      active: pin.enabled,
    }));
    if (draft) {
      saved.push({
        id: 'draft',
        latitude: draft.latitude,
        longitude: draft.longitude,
        radiusMeters: milesToMeters(radiusMiles),
        active: true,
      });
    }
    return saved;
  }, [pins, draft, radiusMiles]);

  const drop = (point: LatLng) => {
    setDraft(point);
    setSheet(true);
    if (!name) setName('New pin');
  };

  const chooseHit = (hit: SearchHit) => {
    skipSuggest.current = true;
    setSuggestions([]);
    setDraft({ latitude: hit.latitude, longitude: hit.longitude });
    setName(hit.name || query.trim() || 'Pin');
    setZoom(16);
    setSheet(true);
    setHits([]);
    setSearchNote(hit.name);
  };

  const pickSuggestion = async (suggestion: SearchSuggestion) => {
    skipSuggest.current = true;
    setQuery(suggestion.text);
    setSuggestions([]);
    setSearchNote('Looking up that address…');
    try {
      const hit = await resolveSuggestion(suggestion, searchBias);
      if (!hit) {
        setSearchNote('No match. Try a street or a business name.');
        return;
      }
      chooseHit(hit);
    } catch {
      setSearchNote('Search needs a network connection.');
    }
  };

  const runSearch = async () => {
    setSearchNote('Searching…');
    setHits([]);
    setSuggestions([]);
    try {
      const found = await searchAddress(query, here ?? center);
      if (!found.length) {
        setSearchNote('No match. Try a street or a business name.');
        return;
      }
      if (found.length === 1) {
        chooseHit(found[0]);
        return;
      }
      setHits(found);
      setSearchNote('Pick a match');
    } catch {
      setSearchNote('Search needs a network connection.');
    }
  };

  const save = async () => {
    if (!draft) return;
    const pin: Pin = {
      id: editing?.id ?? newId('pin'),
      name: name.trim() || 'Pin',
      latitude: draft.latitude,
      longitude: draft.longitude,
      radiusMiles,
      reminder: reminder.trim(),
      enabled: editing?.enabled ?? true,
      notifyOnLeave,
      createdAt: editing?.createdAt ?? new Date().toISOString(),
    };
    await upsertPin(pin);
    onBack();
  };

  return (
    <Screen>
      <Header title="Map" onBack={closeSheetOrLeave} />
      <View style={styles.searchRow}>
        <View style={styles.searchField}>
          <Field
            label="Search address"
            value={query}
            onChangeText={setQuery}
            placeholder="Dobbs Peterbilt, Memphis, TN"
            keyboardType="default"
            onSubmitEditing={() => void runSearch()}
          />
        </View>
        <Pressable style={styles.searchBtn} onPress={() => void runSearch()}>
          <Text style={styles.searchBtnText}>Go</Text>
        </Pressable>
      </View>
      {searchNote ? <Text style={styles.note}>{searchNote}</Text> : null}
      {suggestions.length ? (
        <View style={styles.hitList}>
          {suggestions.map((suggestion) => (
            <Pressable key={suggestion.magicKey} style={styles.hit} onPress={() => void pickSuggestion(suggestion)}>
              <Text style={styles.hitText}>{suggestion.text}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      {hits.length ? (
        <View style={styles.hitList}>
          {hits.map((hit) => (
            <Pressable key={`${hit.latitude},${hit.longitude},${hit.name}`} style={styles.hit} onPress={() => chooseHit(hit)}>
              <Text style={styles.hitText}>{hit.name}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
      <Text style={styles.hint}>Tap or long-press the map to drop a pin.</Text>
      <View style={[styles.map, sheet && styles.mapShort]}>
        <StreetMap center={center} zoom={zoom} markers={markers} circles={circles} onPress={drop} onLongPress={drop} />
      </View>
      {sheet ? (
        <ScrollView style={styles.sheet} contentContainerStyle={styles.sheetBody}>
          <Text style={styles.sheetTitle}>{editing ? 'Edit pin' : 'Add pin'}</Text>
          <Field label="Name" value={name} onChangeText={setName} />
          <Text style={styles.label}>Radius · {radiusMiles} mile{radiusMiles === 1 ? '' : 's'}</Text>
          <View style={styles.presets}>
            {PRESETS.map((preset) => (
              <Pressable
                key={preset}
                onPress={() => setRadiusMiles(preset)}
                style={[styles.preset, radiusMiles === preset && styles.presetOn]}
              >
                <Text style={[styles.presetText, radiusMiles === preset && styles.presetTextOn]}>
                  {preset < 1 ? `${preset} mi` : `${preset} mi`}
                </Text>
              </Pressable>
            ))}
          </View>
          <Field label="Reminder" value={reminder} onChangeText={setReminder} placeholder="What should I remember here?" />
          <PrimaryButton label="Save pin" onPress={() => void save()} />
          <Pressable style={styles.leave} onPress={() => setNotifyOnLeave((value) => !value)}>
            <Text style={styles.leaveText}>{notifyOnLeave ? 'Also remind on leave: On' : 'Also remind on leave: Off'}</Text>
          </Pressable>
        </ScrollView>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'flex-end', paddingHorizontal: 12, gap: 8 },
  searchField: { flex: 1 },
  searchBtn: {
    minHeight: 52,
    minWidth: 64,
    marginBottom: 12,
    borderRadius: 12,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchBtnText: { color: colors.navyDeep, fontSize: 18, fontWeight: '800' },
  note: { color: colors.textMuted, paddingHorizontal: 16, marginBottom: 6, fontWeight: '600' },
  hitList: { paddingHorizontal: 12, marginBottom: 8, gap: 6 },
  hit: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.navyCard,
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  hitText: { color: colors.text, fontSize: 16, fontWeight: '700' },
  hint: { color: colors.textMuted, paddingHorizontal: 16, marginBottom: 6, fontWeight: '600' },
  map: { flex: 1, marginHorizontal: 12, borderRadius: 16, overflow: 'hidden', minHeight: 180 },
  mapShort: { flex: 0.55, minHeight: 140 },
  sheet: { maxHeight: 430, backgroundColor: colors.sheet, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  sheetBody: { padding: 16, paddingBottom: 24 },
  sheetTitle: { color: colors.text, fontSize: 22, fontWeight: '800', marginBottom: 8 },
  label: { color: colors.textMuted, fontSize: type.label, fontWeight: '700', marginBottom: 8 },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  preset: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
    backgroundColor: colors.navyCard,
  },
  presetOn: { backgroundColor: colors.glow, borderColor: colors.glow },
  presetText: { color: colors.text, fontWeight: '800', fontSize: 16 },
  presetTextOn: { color: colors.navyDeep },
  leave: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginTop: 10,
  },
  leaveText: { color: colors.text, fontSize: type.body, fontWeight: '700' },
});
