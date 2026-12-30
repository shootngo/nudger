import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { LatLng } from './types';

export async function requestForegroundLocation(): Promise<boolean> {
  const current = await Location.getForegroundPermissionsAsync();
  if (current.granted) return true;
  const next = await Location.requestForegroundPermissionsAsync();
  return next.granted;
}

export async function requestBackgroundLocation(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const current = await Location.getBackgroundPermissionsAsync();
  if (current.granted) return true;
  const next = await Location.requestBackgroundPermissionsAsync();
  return next.granted;
}

export async function getCurrentPlace(): Promise<LatLng | null> {
  const allowed = await requestForegroundLocation();
  if (!allowed) return null;
  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });
  return {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
  };
}
