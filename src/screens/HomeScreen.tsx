import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '../components/BigButton';
import { Screen } from '../components/Screen';
import { useNudger } from '../NudgerContext';
import { colors, type } from '../theme';

export type AppScreen = 'map' | 'reminders' | 'maintenance' | 'quick' | 'trail';

type Props = {
  onOpen: (screen: AppScreen) => void;
};

export function HomeScreen({ onOpen }: Props) {
  const { pins, geofenceNote, activeTrail } = useNudger();
  const onCount = pins.filter((pin) => pin.enabled).length;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.brand}>
          <Image source={require('../../assets/icon.png')} style={styles.icon} />
          <Text style={styles.name}>Nudger</Text>
          <Text style={styles.tag}>Remind me when I get there</Text>
        </View>

        <View style={styles.buttons}>
          <BigButton label="Map" hint="Drop a pin and set a radius" onPress={() => onOpen('map')} />
          <BigButton label="Reminders" hint="Every pin and its reminder" onPress={() => onOpen('reminders')} />
          <BigButton label="Maintenance Log" hint="Shop notes for the truck" onPress={() => onOpen('maintenance')} />
          <BigButton
            label="Trail"
            hint={activeTrail && !activeTrail.endedAt ? 'Recording your walk' : 'Mark the truck and walk back'}
            onPress={() => onOpen('trail')}
          />
          <BigButton
            label="Quick-add"
            hint="Pin this spot and write the reminder"
            accent
            onPress={() => onOpen('quick')}
          />
        </View>

        <Text style={styles.foot}>
          {onCount} pin{onCount === 1 ? '' : 's'} on · stored on this phone
        </Text>
        {geofenceNote ? <Text style={styles.note}>{geofenceNote}</Text> : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  brand: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 14,
  },
  icon: {
    width: 92,
    height: 92,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.glowMid,
  },
  name: {
    marginTop: 8,
    color: colors.text,
    fontSize: type.wordmark,
    fontWeight: '800',
  },
  tag: {
    marginTop: 2,
    color: colors.glow,
    fontSize: type.body,
    fontWeight: '600',
  },
  buttons: { gap: 10 },
  foot: {
    marginTop: 16,
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
  },
  note: {
    marginTop: 8,
    textAlign: 'center',
    color: colors.glow,
    fontSize: type.caption,
    fontWeight: '600',
    lineHeight: 20,
  },
});
