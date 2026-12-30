import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { distanceMeters, milesToMeters } from './geo';
import { LatLng, Pin, ANDROID_GEOFENCE_LIMIT, GEOFENCE_TASK, IOS_GEOFENCE_LIMIT } from './types';

export function geofenceLimit(): number {
  if (Platform.OS === 'ios') return IOS_GEOFENCE_LIMIT;
  if (Platform.OS === 'android') return ANDROID_GEOFENCE_LIMIT;
  return 0;
}

export function nearestPins(pins: Pin[], here: LatLng | null, limit: number): Pin[] {
  const enabled = pins.filter((pin) => pin.enabled);
  if (!here) return enabled.slice(0, limit);
  return enabled
    .slice()
    .sort((a, b) => distanceMeters(here, a) - distanceMeters(here, b))
    .slice(0, limit);
}

export async function syncGeofences(pins: Pin[], here: LatLng | null): Promise<{ registered: number; skipped: number }> {
  if (Platform.OS === 'web') {
    return { registered: 0, skipped: pins.filter((pin) => pin.enabled).length };
  }
  const limit = geofenceLimit();
  const chosen = nearestPins(pins, here, limit);
  const skipped = Math.max(0, pins.filter((pin) => pin.enabled).length - chosen.length);
  const regions: Location.LocationRegion[] = chosen.map((pin) => ({
    identifier: pin.id,
    latitude: pin.latitude,
    longitude: pin.longitude,
    radius: milesToMeters(pin.radiusMiles),
    notifyOnEnter: true,
    notifyOnExit: pin.notifyOnLeave,
  }));

  const started = await Location.hasStartedGeofencingAsync(GEOFENCE_TASK);
  if (regions.length === 0) {
    if (started) await Location.stopGeofencingAsync(GEOFENCE_TASK);
    return { registered: 0, skipped };
  }
  await Location.startGeofencingAsync(GEOFENCE_TASK, regions);
  return { registered: regions.length, skipped };
}
