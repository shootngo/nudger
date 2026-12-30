import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Header } from '../components/Header';
import { Screen } from '../components/Screen';
import { draftPin, samplePins } from '../sample';
import { colors, radius, type } from '../theme';

type Props = {
  onBack: () => void;
};

export function MapScreen({ onBack }: Props) {
  return (
    <Screen>
      <Header title="Map" onBack={onBack} />
      <View style={styles.search}>
        <Text style={styles.searchLabel}>Search</Text>
        <Text style={styles.searchValue}>{draftPin.search}</Text>
      </View>

      <View style={styles.map}>
        <View style={styles.river} />
        <View style={[styles.road, styles.roadH, { top: '38%' }]} />
        <View style={[styles.road, styles.roadH, { top: '62%' }]} />
        <View style={[styles.road, styles.roadV, { left: '46%' }]} />
        <View style={[styles.road, styles.roadV, { left: '72%' }]} />
        <Text style={[styles.place, { left: 16, top: 14 }]}>West Memphis</Text>
        <Text style={[styles.place, { right: 18, top: 18 }]}>Memphis</Text>
        <Text style={[styles.place, { left: 18, bottom: 18 }]}>I-40</Text>
        <Text style={[styles.waterLabel, { left: '8%', top: '58%' }]}>Mississippi</Text>

        {samplePins.map((pin) => (
          <View
            key={pin.id}
            style={[
              styles.pinWrap,
              { left: `${pin.x}%`, top: `${pin.y}%` },
            ]}
          >
            <View
              style={[
                styles.circle,
                {
                  width: pin.radiusMiles * 78,
                  height: pin.radiusMiles * 78,
                  marginLeft: -(pin.radiusMiles * 39),
                  marginTop: -(pin.radiusMiles * 39),
                  opacity: pin.enabled ? 1 : 0.35,
                },
              ]}
            />
            <View style={[styles.pin, !pin.enabled && styles.pinOff]}>
              <View style={styles.pinDot} />
            </View>
            <Text style={styles.pinName}>{pin.name}</Text>
          </View>
        ))}
      </View>

      <View style={styles.sheet}>
        <View style={styles.handle} />
        <Text style={styles.sheetTitle}>Add pin</Text>

        <Text style={styles.fieldLabel}>Name</Text>
        <View style={styles.field}>
          <Text style={styles.fieldText}>{draftPin.name}</Text>
        </View>

        <View style={styles.radiusRow}>
          <Text style={styles.fieldLabel}>Radius</Text>
          <Text style={styles.radiusValue}>{draftPin.radiusMiles} mile</Text>
        </View>
        <View style={styles.sliderTrack}>
          <View style={styles.sliderFill} />
          <View style={styles.sliderThumb} />
        </View>
        <View style={styles.sliderEnds}>
          <Text style={styles.sliderEnd}>¼ mi</Text>
          <Text style={styles.sliderEnd}>5 mi</Text>
        </View>

        <Text style={styles.fieldLabel}>Reminder</Text>
        <View style={[styles.field, styles.reminderBox]}>
          <Text style={styles.fieldText}>{draftPin.reminder}</Text>
        </View>

        <Pressable style={styles.save}>
          <Text style={styles.saveText}>Save pin</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    marginHorizontal: 16,
    marginBottom: 10,
    minHeight: 52,
    borderRadius: 14,
    backgroundColor: colors.navyCard,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  searchLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  searchValue: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '700',
  },
  map: {
    flex: 1,
    marginHorizontal: 12,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#08203A',
    borderWidth: 1,
    borderColor: colors.line,
  },
  river: {
    position: 'absolute',
    left: -30,
    top: 40,
    width: 78,
    height: 280,
    borderRadius: 40,
    backgroundColor: 'rgba(26, 168, 200, 0.35)',
    transform: [{ rotate: '18deg' }],
  },
  road: {
    position: 'absolute',
    backgroundColor: 'rgba(201, 211, 220, 0.28)',
  },
  roadH: {
    left: 0,
    right: 0,
    height: 3,
  },
  roadV: {
    top: 0,
    bottom: 0,
    width: 3,
  },
  place: {
    position: 'absolute',
    color: 'rgba(244, 251, 255, 0.72)',
    fontSize: 13,
    fontWeight: '700',
  },
  waterLabel: {
    position: 'absolute',
    color: 'rgba(60, 224, 255, 0.7)',
    fontSize: 12,
    fontWeight: '700',
    transform: [{ rotate: '-70deg' }],
  },
  pinWrap: {
    position: 'absolute',
    alignItems: 'center',
  },
  circle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: colors.glow,
    backgroundColor: colors.glowSoft,
  },
  pin: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.pin,
    borderWidth: 2,
    borderColor: '#FFD0D4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -11,
  },
  pinOff: {
    backgroundColor: colors.off,
    borderColor: colors.silver,
  },
  pinDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.text,
  },
  pinName: {
    marginTop: 4,
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
    textShadowColor: colors.navyDeep,
    textShadowRadius: 4,
  },
  sheet: {
    marginTop: -8,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 16,
  },
  handle: {
    alignSelf: 'center',
    width: 48,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.glowMid,
    marginBottom: 8,
  },
  sheetTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontSize: type.label,
    fontWeight: '700',
    marginBottom: 4,
  },
  field: {
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: colors.navyCard,
    borderWidth: 1.5,
    borderColor: colors.line,
    paddingHorizontal: 12,
    justifyContent: 'center',
    marginBottom: 10,
  },
  fieldText: {
    color: colors.text,
    fontSize: type.body,
    fontWeight: '600',
  },
  radiusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  radiusValue: {
    color: colors.glow,
    fontSize: 18,
    fontWeight: '800',
  },
  sliderTrack: {
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.navyRaised,
    marginTop: 8,
    justifyContent: 'center',
  },
  sliderFill: {
    width: '28%',
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.glow,
  },
  sliderThumb: {
    position: 'absolute',
    left: '26%',
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.text,
    borderWidth: 3,
    borderColor: colors.glow,
  },
  sliderEnds: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 8,
  },
  sliderEnd: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '700',
  },
  reminderBox: {
    minHeight: 64,
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  save: {
    minHeight: 58,
    borderRadius: radius.button,
    backgroundColor: colors.glow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    color: colors.navyDeep,
    fontSize: type.button,
    fontWeight: '800',
  },
});
