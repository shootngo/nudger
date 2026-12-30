import { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { confirmDelete } from '../confirm';
import { useBackStep } from '../back';
import { newId, todayLabel } from '../geo';
import { useNudger } from '../NudgerContext';
import { resolveSuggestion, SearchSuggestion, suggestAddresses } from '../search';
import { BUILTIN_SHOPS, shopPin, shopRadius } from '../shop';
import { colors, type } from '../theme';
import { LatLng, Note, Pin } from '../types';

const PRESETS = [0.25, 0.5, 1, 2, 5];
const MEMPHIS = { latitude: 35.117, longitude: -90.025 };

type Props = { onBack: () => void };

export function MaintenanceScreen({ onBack }: Props) {
  const { notes, pins, here, shop, upsertNote, upsertPin, deleteNote, refreshLocation, selectShop, setShopRadius, setOtherShop } = useNudger();
  const [shopOpen, setShopOpen] = useState(false);
  const [editing, setEditing] = useState<Note | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [pinId, setPinId] = useState<string | null>(null);
  const [pinning, setPinning] = useState(false);
  const [changingShop, setChangingShop] = useState(false);
  const [pinForNote, setPinForNote] = useState<Note | null>(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<SearchSuggestion[]>([]);
  const [place, setPlace] = useState<LatLng | null>(null);
  const [placeName, setPlaceName] = useState('');
  const [radiusMiles, setRadiusMiles] = useState(1);
  const [pinError, setPinError] = useState('');
  const skipSuggest = useRef(false);

  const closePinFlow = () => {
    setPinning(false);
    setChangingShop(false);
    setPinForNote(null);
    setSuggestions([]);
    setPinError('');
  };

  useBackStep(pinning || adding, () => {
    if (pinning) {
      closePinFlow();
      return;
    }
    setAdding(false);
  });

  const searchBias = here ?? place ?? MEMPHIS;

  useEffect(() => {
    if (!pinning) return;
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
        .then(setSuggestions)
        .catch(() => setSuggestions([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [pinning, query, searchBias.latitude, searchBias.longitude]);

  const openForm = (note?: Note) => {
    setEditing(note ?? null);
    setAdding(true);
    setTitle(note?.title ?? '');
    setDetail(note?.detail ?? '');
    setPinId(note ? note.pinId : shopPin(pins)?.id ?? null);
  };

  const save = async () => {
    const note: Note = {
      id: editing?.id ?? newId('note'),
      date: editing?.date ?? todayLabel(),
      title: title.trim() || 'Shop note',
      detail: detail.trim(),
      pinId,
      status: editing?.status ?? 'open',
    };
    await upsertNote(note);
    setAdding(false);
  };

  const startPinFlow = (note: Note | null) => {
    setPinForNote(note);
    setPinning(true);
    setQuery('');
    setSuggestions([]);
    setPlace(null);
    setPlaceName('');
    setRadiusMiles(1);
    setPinError('');
  };

  const chooseSuggestion = async (suggestion: SearchSuggestion) => {
    skipSuggest.current = true;
    setQuery(suggestion.text);
    setSuggestions([]);
    setPinError('');
    try {
      const hit = await resolveSuggestion(suggestion, searchBias);
      if (!hit) {
        setPinError('No match. Try a street or a business name.');
        return;
      }
      setPlace({ latitude: hit.latitude, longitude: hit.longitude });
      setPlaceName(hit.name);
    } catch {
      setPinError('Search needs a network connection.');
    }
  };

  const useCurrentLocation = async () => {
    setPinError('');
    const current = here ?? (await refreshLocation());
    if (!current) {
      setPinError('Location is needed to pin this spot.');
      return;
    }
    setPlace(current);
    setPlaceName('Current location');
    setSuggestions([]);
  };

  const savePinForNote = async () => {
    if (!place) {
      setPinError('Search an address or use your current location.');
      return;
    }
    const noteTitle = (pinForNote?.title ?? title).trim() || 'Shop note';
    const pin: Pin = {
      id: newId('pin'),
      name: placeName || query.trim() || 'Shop',
      latitude: place.latitude,
      longitude: place.longitude,
      radiusMiles,
      reminder: `Shop notes: ${noteTitle}`,
      enabled: true,
      notifyOnLeave: false,
      createdAt: new Date().toISOString(),
    };
    await upsertPin(pin);
    if (changingShop) {
      await setOtherShop({
        id: 'other',
        name: placeName || query.trim() || 'Other shop',
        address: placeName || query.trim() || 'Custom shop',
        latitude: place.latitude,
        longitude: place.longitude,
      });
      closePinFlow();
      return;
    }
    if (pinForNote) {
      await upsertNote({ ...pinForNote, pinId: pin.id });
    } else {
      setPinId(pin.id);
    }
    closePinFlow();
  };

  if (pinning) {
    return (
      <Screen>
        <Header title="New pin" onBack={closePinFlow} />
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled">
          <Field
            label="Search address"
            value={query}
            onChangeText={setQuery}
            placeholder="Shop name or street address"
            keyboardType="default"
          />
          {suggestions.map((suggestion) => (
            <Pressable key={suggestion.magicKey} style={styles.choice} onPress={() => void chooseSuggestion(suggestion)}>
              <Text style={styles.choiceText}>{suggestion.text}</Text>
            </Pressable>
          ))}
          <PrimaryButton label="Use my current location" tone="plain" onPress={() => void useCurrentLocation()} />
          {place ? <Text style={styles.lead}>Pin: {placeName}</Text> : null}
          <Text style={styles.label}>Radius · {radiusMiles} mile{radiusMiles === 1 ? '' : 's'}</Text>
          <View style={styles.presets}>
            {PRESETS.map((preset) => (
              <Pressable
                key={preset}
                onPress={() => setRadiusMiles(preset)}
                style={[styles.preset, radiusMiles === preset && styles.presetOn]}
              >
                <Text style={[styles.presetText, radiusMiles === preset && styles.presetTextOn]}>{preset} mi</Text>
              </Pressable>
            ))}
          </View>
          {pinError ? <Text style={styles.error}>{pinError}</Text> : null}
          <PrimaryButton label={changingShop ? 'Save shop' : 'Save pin and tie note'} onPress={() => void savePinForNote()} />
        </ScrollView>
      </Screen>
    );
  }

  if (adding) {
    return (
      <Screen>
        <Header title="Shop note" onBack={() => setAdding(false)} />
        <ScrollView contentContainerStyle={styles.list}>
          <Field label="What needs doing" value={title} onChangeText={setTitle} placeholder="Marker light out" />
          <Field label="Details" value={detail} onChangeText={setDetail} multiline />
          <Text style={styles.label}>Tie to a pin</Text>
          <Pressable style={styles.choice} onPress={() => setPinId(null)}>
            <Text style={styles.choiceText}>{pinId == null ? '● No pin' : '○ No pin'}</Text>
          </Pressable>
          {pins.map((pin) => (
            <Pressable key={pin.id} style={styles.choice} onPress={() => setPinId(pin.id)}>
              <Text style={styles.choiceText}>{pinId === pin.id ? '● ' : '○ '}{pin.name}</Text>
            </Pressable>
          ))}
          <Pressable style={styles.choice} onPress={() => startPinFlow(null)}>
            <Text style={styles.choiceText}>+ New pin for this note</Text>
          </Pressable>
          <PrimaryButton label="Save note" onPress={() => void save()} />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
        <Header title="Maintenance Log" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
        <View style={styles.card}>
          <Text style={styles.date}>Shop</Text>
          <Pressable style={styles.choice} onPress={() => setShopOpen((open) => !open)}>
            <Text style={styles.choiceText}>
              {shopPin(pins)?.name ?? 'Dobbs Peterbilt'} · {shopPin(pins)?.address ?? ''}
            </Text>
          </Pressable>
          {shopOpen ? (
            <View>
              {BUILTIN_SHOPS.map((choice) => (
                <Pressable
                  key={choice.id}
                  style={styles.choice}
                  onPress={() => {
                    setShopOpen(false);
                    void selectShop(choice.id);
                  }}
                >
                  <Text style={styles.choiceText}>
                    {shop.selectedId === choice.id ? '● ' : '○ '}
                    {choice.name} · {choice.address}
                  </Text>
                </Pressable>
              ))}
              <Pressable
                style={styles.choice}
                onPress={() => {
                  setShopOpen(false);
                  if (shop.other) void selectShop('other');
                  setChangingShop(true);
                  startPinFlow(null);
                }}
              >
                <Text style={styles.choiceText}>{shop.selectedId === 'other' ? '● ' : '○ '}Other shop…</Text>
              </Pressable>
            </View>
          ) : null}
          <Text style={styles.label}>Shop radius · {shopRadius(shop)} mile{shopRadius(shop) === 1 ? '' : 's'}</Text>
          <View style={styles.presets}>
            {PRESETS.map((preset) => (
              <Pressable
                key={preset}
                onPress={() => void setShopRadius(preset)}
                style={[styles.preset, shopRadius(shop) === preset && styles.presetOn]}
              >
                <Text style={[styles.presetText, shopRadius(shop) === preset && styles.presetTextOn]}>{preset} mi</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <Text style={styles.lead}>Open shop notes. A pin at the shop can show these when you arrive.</Text>
        {notes.map((note) => {
          const pin = pins.find((item) => item.id === note.pinId);
          return (
            <View key={note.id} style={styles.card}>
              <View style={styles.top}>
                <Text style={styles.date}>{note.date}</Text>
                <Pressable onPress={() => void upsertNote({ ...note, status: note.status === 'open' ? 'done' : 'open' })}>
                  <Text style={styles.status}>{note.status === 'open' ? 'Open' : 'Done'}</Text>
                </Pressable>
              </View>
              <Text style={styles.title}>{note.title}</Text>
              <Text style={styles.detail}>{note.detail}</Text>
              {pin ? (
                <Text style={styles.pin}>Tied to {pin.name}</Text>
              ) : (
                <Pressable onPress={() => startPinFlow(note)}>
                  <Text style={styles.addPin}>Add pin</Text>
                </Pressable>
              )}
              <View style={styles.actions}>
                <Pressable onPress={() => openForm(note)}>
                  <Text style={styles.action}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => confirmDelete('Delete this shop note?', () => void deleteNote(note.id))}>
                  <Text style={styles.delete}>Delete</Text>
                </Pressable>
              </View>
            </View>
          );
        })}
        <PrimaryButton label="Add shop note" onPress={() => openForm()} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 16, paddingBottom: 24, gap: 12 },
  lead: { color: colors.textMuted, fontSize: type.body, fontWeight: '600', lineHeight: 24 },
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 16,
  },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { color: colors.glow, fontSize: type.caption, fontWeight: '800' },
  status: { color: colors.open, fontSize: type.caption, fontWeight: '800' },
  title: { marginTop: 8, color: colors.text, fontSize: 24, fontWeight: '800' },
  detail: { marginTop: 6, color: colors.text, fontSize: type.body, fontWeight: '600', lineHeight: 24 },
  pin: { marginTop: 10, color: colors.textMuted, fontSize: type.caption, fontWeight: '700' },
  addPin: { marginTop: 10, color: colors.glow, fontSize: type.body, fontWeight: '800' },
  error: { color: colors.pin, fontWeight: '700' },
  presets: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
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
  actions: { marginTop: 12, flexDirection: 'row', gap: 22 },
  action: { color: colors.glow, fontSize: type.body, fontWeight: '800' },
  delete: { color: colors.pin, fontSize: type.body, fontWeight: '800' },
  label: { color: colors.textMuted, fontWeight: '700', marginBottom: 8 },
  choice: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    justifyContent: 'center',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  choiceText: { color: colors.text, fontSize: type.body, fontWeight: '700' },
});
