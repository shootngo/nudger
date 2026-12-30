import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Screen } from '../components/Screen';
import { colors, radius, type } from '../theme';

type Props = {
  onBack: () => void;
};

export function ArrivalScreen({ onBack }: Props) {
  return (
    <Screen>
      <View style={styles.backdrop}>
        <View style={styles.mapHint}>
          <View style={styles.river} />
          <View style={[styles.road, { top: '34%' }]} />
          <View style={[styles.road, { top: '58%' }]} />
          <View style={styles.pin} />
          <Text style={styles.behind}>Dobbs Peterbilt · 1 mile</Text>
        </View>
        <View style={styles.dim} />
        <View style={styles.banner}>
          <Text style={styles.bannerApp}>NUDGER · NOW</Text>
          <Text style={styles.bannerTitle}>Arrived at Dobbs Peterbilt</Text>
          <Text style={styles.bannerBody}>Ask about the marker light and the front-end alignment.</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.kicker}>You are inside 1 mile</Text>
          <Text style={styles.title}>Dobbs Peterbilt</Text>
          <Text style={styles.reminder}>Ask about the marker light and the front-end alignment.</Text>

          <View style={styles.notes}>
            <Text style={styles.notesTitle}>Open shop notes</Text>
            <Text style={styles.note}>· Marker light out</Text>
            <Text style={styles.note}>· Front end alignment</Text>
          </View>

          <Pressable style={styles.primary} onPress={onBack}>
            <Text style={styles.primaryText}>Got it</Text>
          </Pressable>
          <Pressable style={styles.secondary} onPress={onBack}>
            <Text style={styles.secondaryText}>Open reminder</Text>
          </Pressable>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#08203A',
    paddingHorizontal: 16,
    paddingBottom: 18,
  },
  mapHint: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#08203A',
  },
  river: {
    position: 'absolute',
    left: -20,
    top: 80,
    width: 70,
    height: 260,
    borderRadius: 36,
    backgroundColor: 'rgba(26, 168, 200, 0.28)',
    transform: [{ rotate: '16deg' }],
  },
  road: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: 'rgba(201, 211, 220, 0.22)',
  },
  pin: {
    position: 'absolute',
    left: '46%',
    top: '28%',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.pin,
  },
  behind: {
    position: 'absolute',
    left: '28%',
    top: '32%',
    color: 'rgba(244, 251, 255, 0.7)',
    fontSize: type.caption,
    fontWeight: '700',
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.overlay,
  },
  banner: {
    marginTop: 18,
    backgroundColor: colors.navyCard,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.glowMid,
    padding: 14,
  },
  bannerApp: {
    color: colors.glow,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  bannerTitle: {
    marginTop: 4,
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  bannerBody: {
    marginTop: 4,
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
  },
  card: {
    marginTop: 'auto',
    backgroundColor: colors.sheet,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.glow,
    padding: 18,
  },
  kicker: {
    color: colors.glow,
    fontSize: type.label,
    fontWeight: '800',
  },
  title: {
    marginTop: 6,
    color: colors.text,
    fontSize: 28,
    fontWeight: '800',
  },
  reminder: {
    marginTop: 10,
    color: colors.text,
    fontSize: type.reminder,
    fontWeight: '700',
    lineHeight: 30,
  },
  notes: {
    marginTop: 14,
    marginBottom: 16,
    backgroundColor: colors.navyCard,
    borderRadius: 14,
    padding: 12,
  },
  notesTitle: {
    color: colors.open,
    fontSize: type.caption,
    fontWeight: '800',
    marginBottom: 6,
  },
  note: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '700',
    lineHeight: 26,
  },
  primary: {
    minHeight: 60,
    borderRadius: radius.button,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryText: {
    color: colors.navyDeep,
    fontSize: type.button,
    fontWeight: '800',
  },
  secondary: {
    marginTop: 10,
    minHeight: 54,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '800',
  },
});
