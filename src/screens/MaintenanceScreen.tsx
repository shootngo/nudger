import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { sampleNotes } from '../sample';
import { colors, radius, type } from '../theme';

type Props = {
  onBack: () => void;
};

export function MaintenanceScreen({ onBack }: Props) {
  return (
    <Screen>
      <Header title="Maintenance Log" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.list}>
        <Text style={styles.lead}>Open shop notes. A pin at the shop can show these when you arrive.</Text>
        {sampleNotes.map((note) => (
          <View key={note.id} style={styles.card}>
            <View style={styles.top}>
              <Text style={styles.date}>{note.date}</Text>
              <Text style={styles.status}>{note.status === 'open' ? 'Open' : 'Done'}</Text>
            </View>
            <Text style={styles.title}>{note.title}</Text>
            <Text style={styles.detail}>{note.detail}</Text>
            <Text style={styles.pin}>{note.pinName ? `Tied to ${note.pinName}` : 'No pin yet'}</Text>
          </View>
        ))}
        <Pressable style={styles.add}>
          <Text style={styles.addText}>Add shop note</Text>
        </Pressable>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 16,
    paddingBottom: 24,
    gap: 12,
  },
  lead: {
    color: colors.textMuted,
    fontSize: type.body,
    fontWeight: '600',
    lineHeight: 24,
    marginBottom: 4,
  },
  card: {
    backgroundColor: colors.navyCard,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.line,
    padding: 16,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    color: colors.glow,
    fontSize: type.caption,
    fontWeight: '800',
  },
  status: {
    color: colors.open,
    fontSize: type.caption,
    fontWeight: '800',
  },
  title: {
    marginTop: 8,
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
  },
  detail: {
    marginTop: 6,
    color: colors.text,
    fontSize: type.body,
    fontWeight: '600',
    lineHeight: 24,
  },
  pin: {
    marginTop: 10,
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '700',
  },
  add: {
    marginTop: 6,
    minHeight: 62,
    borderRadius: radius.button,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: colors.navyDeep,
    fontSize: type.button,
    fontWeight: '800',
  },
});
