import { Image, StyleSheet, Text, View } from 'react-native';
import { BigButton } from '../components/BigButton';
import { Screen } from '../components/Screen';
import { colors, type } from '../theme';

type Props = {
  onOpen: (screen: 'map' | 'reminders' | 'maintenance' | 'quick') => void;
};

export function HomeScreen({ onOpen }: Props) {
  return (
    <Screen>
      <View style={styles.body}>
        <View style={styles.brand}>
          <Image source={require('../../assets/icon.png')} style={styles.icon} />
          <Text style={styles.name}>Nudger</Text>
          <Text style={styles.tag}>Remind me when I get there</Text>
        </View>

        <View style={styles.buttons}>
          <BigButton label="Map" hint="Drop a pin and set a radius" onPress={() => onOpen('map')} />
          <BigButton label="Reminders" hint="Every pin and its reminder" onPress={() => onOpen('reminders')} />
          <BigButton
            label="Maintenance Log"
            hint="Shop notes for the truck"
            onPress={() => onOpen('maintenance')}
          />
          <BigButton
            label="Quick-add"
            hint="Pin this spot and write the reminder"
            accent
            onPress={() => onOpen('quick')}
          />
        </View>

        <Text style={styles.foot}>3 pins on this phone · sample data</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    flex: 1,
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  brand: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 18,
  },
  icon: {
    width: 124,
    height: 124,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.glowMid,
  },
  name: {
    marginTop: 12,
    color: colors.text,
    fontSize: type.wordmark,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  tag: {
    marginTop: 4,
    color: colors.glow,
    fontSize: type.body,
    fontWeight: '600',
  },
  buttons: {
    gap: 12,
  },
  foot: {
    marginTop: 'auto',
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: type.caption,
    fontWeight: '600',
    paddingTop: 16,
  },
});
