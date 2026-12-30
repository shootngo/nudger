import AsyncStorage from '@react-native-async-storage/async-storage';
import { Note, Pin, Trail } from './types';

const KEYS = {
  pins: 'nudger.pins',
  notes: 'nudger.notes',
  trails: 'nudger.trails',
  activeTrail: 'nudger.activeTrail',
  permissions: 'nudger.permissionsDone',
  fired: 'nudger.fired',
  shop: 'nudger.shop',
} as const;

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function loadPins(): Promise<Pin[]> {
  return readJson<Pin[]>(KEYS.pins, []);
}

export async function savePins(pins: Pin[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.pins, JSON.stringify(pins));
}

export async function loadNotes(): Promise<Note[]> {
  return readJson<Note[]>(KEYS.notes, []);
}

export async function saveNotes(notes: Note[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.notes, JSON.stringify(notes));
}

export async function loadTrails(): Promise<Trail[]> {
  return readJson<Trail[]>(KEYS.trails, []);
}

export async function saveTrails(trails: Trail[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.trails, JSON.stringify(trails));
}

export async function loadActiveTrail(): Promise<Trail | null> {
  return readJson<Trail | null>(KEYS.activeTrail, null);
}

export async function saveActiveTrail(trail: Trail | null): Promise<void> {
  if (!trail) {
    await AsyncStorage.removeItem(KEYS.activeTrail);
    return;
  }
  await AsyncStorage.setItem(KEYS.activeTrail, JSON.stringify(trail));
}

export async function loadPermissionsDone(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.permissions)) === '1';
}

export async function savePermissionsDone(): Promise<void> {
  await AsyncStorage.setItem(KEYS.permissions, '1');
}

type FiredMap = Record<string, number>;

export async function shouldFire(pinId: string, kind: 'enter' | 'exit'): Promise<boolean> {
  const fired = await readJson<FiredMap>(KEYS.fired, {});
  const key = `${pinId}:${kind}`;
  const last = fired[key] ?? 0;
  return Date.now() - last > 10 * 60 * 1000;
}

export async function loadShopState<T>(fallback: T): Promise<T> {
  return readJson<T>(KEYS.shop, fallback);
}

export async function saveShopState(state: unknown): Promise<void> {
  await AsyncStorage.setItem(KEYS.shop, JSON.stringify(state));
}

export async function markFired(pinId: string, kind: 'enter' | 'exit'): Promise<void> {
  const fired = await readJson<FiredMap>(KEYS.fired, {});
  fired[`${pinId}:${kind}`] = Date.now();
  await AsyncStorage.setItem(KEYS.fired, JSON.stringify(fired));
}
