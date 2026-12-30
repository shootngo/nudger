import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Field } from '../components/Field';
import { Header } from '../components/Header';
import { PrimaryButton } from '../components/PrimaryButton';
import { Screen } from '../components/Screen';
import { newId, todayLabel } from '../geo';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';
import { Note } from '../types';

type Props = { onBack: () => void };

export function MaintenanceScreen({ onBack }: Props) {
  const { notes, pins, upsertNote, deleteNote } = useNudger();
  const [editing, setEditing] = useState<Note | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [pinId, setPinId] = useState<string | null>(null);

  const openForm = (note?: Note) => {
    setEditing(note ?? null);
    setAdding(true);
    setTitle(note?.title ?? '');
    setDetail(note?.detail ?? '');
    setPinId(note?.pinId ?? null);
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
          <PrimaryButton label="Save note" onPress={() => void save()} />
        </ScrollView>
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title="Maintenance Log" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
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
              <Text style={styles.pin}>{pin ? `Tied to ${pin.name}` : 'No pin yet'}</Text>
              <View style={styles.actions}>
                <Pressable onPress={() => openForm(note)}>
                  <Text style={styles.action}>Edit</Text>
                </Pressable>
                <Pressable onPress={() => void deleteNote(note.id)}>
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
