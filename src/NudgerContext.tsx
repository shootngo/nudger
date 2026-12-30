import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as Location from 'expo-location';
import { demoNotes, demoPins, demoTrail } from './demo';
import { syncGeofences } from './geofence';
import { distanceMeters, newId } from './geo';
import { getCurrentPlace, requestBackgroundLocation, requestForegroundLocation } from './location';
import { prepareNotifications, requestNotificationPermission, showReminderNotification } from './notify';
import {
  loadActiveTrail,
  loadNotes,
  loadPermissionsDone,
  loadPins,
  loadShopState,
  loadTrails,
  markFired,
  saveActiveTrail,
  saveNotes,
  savePermissionsDone,
  savePins,
  saveShopState,
  saveTrails,
  shouldFire,
} from './storage';
import { applyShopPin, defaultShopState, shopPin, ShopChoice, ShopId, ShopState } from './shop';
import { Arrival, LatLng, Note, Pin, Trail, TRAIL_TASK, Waypoint } from './types';

type Store = {
  ready: boolean;
  demo: boolean;
  permissionsDone: boolean;
  pins: Pin[];
  notes: Note[];
  trails: Trail[];
  activeTrail: Trail | null;
  here: LatLng | null;
  arrival: Arrival | null;
  geofenceNote: string;
  finishPermissions: () => Promise<void>;
  refreshLocation: () => Promise<LatLng | null>;
  upsertPin: (pin: Pin) => Promise<void>;
  deletePin: (id: string) => Promise<void>;
  upsertNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  dismissArrival: () => void;
  startTrail: () => Promise<void>;
  stopTrail: () => Promise<void>;
  addWaypoint: (name: string) => Promise<void>;
  renameTrail: (id: string, name: string) => Promise<void>;
  deleteTrail: (id: string) => Promise<void>;
  shop: ShopState;
  selectShop: (id: ShopId) => Promise<void>;
  setShopRadius: (miles: number) => Promise<void>;
  setOtherShop: (shop: ShopChoice) => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

function queryFlag(name: string): boolean {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get(name) === '1';
}

export function NudgerProvider({ children }: { children: ReactNode }) {
  const demo = queryFlag('demo');
  const [ready, setReady] = useState(false);
  const [permissionsDone, setPermissionsDone] = useState(demo);
  const [pins, setPins] = useState<Pin[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [trails, setTrails] = useState<Trail[]>([]);
  const [activeTrail, setActiveTrail] = useState<Trail | null>(null);
  const [here, setHere] = useState<LatLng | null>(null);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [geofenceNote, setGeofenceNote] = useState('');
  const [shop, setShop] = useState<ShopState>(defaultShopState());
  const insideRef = useRef<Record<string, boolean>>({});

  const persistPins = useCallback(async (next: Pin[]) => {
    setPins(next);
    if (!demo) await savePins(next);
  }, [demo]);

  const persistNotes = useCallback(async (next: Note[]) => {
    setNotes(next);
    if (!demo) await saveNotes(next);
  }, [demo]);

  const refreshLocation = useCallback(async () => {
    const place = await getCurrentPlace();
    if (place) setHere(place);
    return place;
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await prepareNotifications();
      if (demo) {
        if (!cancelled) {
          const demoShop = defaultShopState();
          setShop(demoShop);
          setPins(applyShopPin(demoPins, demoShop));
          setNotes(demoNotes);
          setTrails([demoTrail]);
          setActiveTrail({ ...demoTrail, endedAt: null, name: 'Stand walk' });
          setHere({ latitude: demoTrail.points[demoTrail.points.length - 1].latitude, longitude: demoTrail.points[demoTrail.points.length - 1].longitude });
          if (Platform.OS === 'web') {
            setGeofenceNote('On the web, reminders show only while this page is open. Browsers cannot run background geofencing.');
          }
          setReady(true);
        }
        return;
      }
      const [savedPins, savedNotes, savedTrails, savedActive, done, savedShop] = await Promise.all([
        loadPins(),
        loadNotes(),
        loadTrails(),
        loadActiveTrail(),
        loadPermissionsDone(),
        loadShopState(defaultShopState()),
      ]);
      if (cancelled) return;
      const nextShop = { ...defaultShopState(), ...savedShop, radii: { ...defaultShopState().radii, ...savedShop.radii } };
      const nextPins = applyShopPin(savedPins, nextShop);
      const currentShop = shopPin(nextPins);
      const nextNotes = currentShop
        ? savedNotes.map((note) => {
            const tied = savedPins.find((pin) => pin.id === note.pinId);
            return tied?.isShop || note.pinId === 'shop-dobbs' || note.pinId === 'dobbs' ? { ...note, pinId: currentShop.id } : note;
          })
        : savedNotes;
      await savePins(nextPins);
      await saveNotes(nextNotes);
      await saveShopState(nextShop);
      setShop(nextShop);
      setPins(nextPins);
      setNotes(nextNotes);
      setTrails(savedTrails);
      setActiveTrail(savedActive);
      setPermissionsDone(done);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [demo]);

  useEffect(() => {
    if (!ready || demo || !permissionsDone) return;
    let sub: Location.LocationSubscription | null = null;
    (async () => {
      const place = await refreshLocation();
      const result = await syncGeofences(pins, place);
      if (Platform.OS === 'web') {
        setGeofenceNote('On the web, reminders show only while this page is open. Browsers cannot run background geofencing.');
      } else if (result.skipped > 0) {
        setGeofenceNote(`Watching the nearest ${result.registered} pins. ${result.skipped} farther pins wait until you get closer.`);
      } else {
        setGeofenceNote('');
      }
      if (Platform.OS === 'web') {
        const allowed = await requestForegroundLocation();
        if (!allowed) return;
        sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 15, timeInterval: 8000 },
          (position) => {
            setHere({ latitude: position.coords.latitude, longitude: position.coords.longitude });
          },
        );
      }
    })();
    return () => {
      sub?.remove();
    };
  }, [ready, demo, permissionsDone, pins, refreshLocation]);

  useEffect(() => {
    if (!here || Platform.OS !== 'web' || demo) return;
    (async () => {
      for (const pin of pins) {
        if (!pin.enabled) continue;
        const inside = distanceMeters(here, pin) <= pin.radiusMiles * 1609.344;
        const wasInside = insideRef.current[pin.id];
        insideRef.current[pin.id] = inside;
        if (wasInside === undefined && !inside) continue;
        if (wasInside === inside) continue;
        const kind = inside ? 'enter' : 'exit';
        if (!inside && !pin.notifyOnLeave) continue;
        if (!(await shouldFire(pin.id, kind))) continue;
        await markFired(pin.id, kind);
        const openNotes = notes.filter((note) => note.pinId === pin.id && note.status === 'open');
        const extra = openNotes.length ? ` Open shop notes: ${openNotes.map((note) => note.title).join(', ')}.` : '';
        const title = kind === 'exit' ? `Leaving ${pin.name}` : `Arrived at ${pin.name}`;
        await showReminderNotification(title, `${pin.reminder}${extra}`);
        setArrival({ pinId: pin.id, kind });
        break;
      }
    })();
  }, [here, pins, notes, demo]);

  useEffect(() => {
    if (!activeTrail || activeTrail.endedAt || demo) return;
    if (Platform.OS === 'web') {
      let sub: Location.LocationSubscription | null = null;
      (async () => {
        const allowed = await requestForegroundLocation();
        if (!allowed) return;
        sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 8, timeInterval: 8000 },
          async (position) => {
            const current = await loadActiveTrail();
            if (!current || current.endedAt) return;
            const nextPoint = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              at: new Date(position.timestamp).toISOString(),
              accuracy: position.coords.accuracy,
            };
            const last = current.points[current.points.length - 1];
            if (last && distanceMeters(last, nextPoint) < 6) return;
            const updated = { ...current, points: [...current.points, nextPoint] };
            await saveActiveTrail(updated);
            setActiveTrail(updated);
            setHere({ latitude: nextPoint.latitude, longitude: nextPoint.longitude });
          },
        );
      })();
      return () => {
        sub?.remove();
      };
    }
    const timer = setInterval(async () => {
      const current = await loadActiveTrail();
      if (current) setActiveTrail(current);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeTrail?.id, activeTrail?.endedAt, demo]);

  const finishPermissions = useCallback(async () => {
    await requestNotificationPermission();
    await requestForegroundLocation();
    if (Platform.OS === 'android') {
      await requestBackgroundLocation();
    } else if (Platform.OS === 'ios') {
      await requestBackgroundLocation();
    }
    await savePermissionsDone();
    setPermissionsDone(true);
    await refreshLocation();
  }, [refreshLocation]);

  const commitShop = useCallback(async (nextShop: ShopState) => {
    const previousShopId = shopPin(pins)?.id;
    const nextPins = applyShopPin(pins, nextShop);
    const nextId = shopPin(nextPins)?.id;
    const nextNotes = nextId
      ? notes.map((note) => (note.pinId && note.pinId === previousShopId ? { ...note, pinId: nextId } : note))
      : notes;
    setShop(nextShop);
    await persistPins(nextPins);
    await persistNotes(nextNotes);
    if (!demo) await saveShopState(nextShop);
  }, [pins, notes, persistPins, persistNotes, demo]);

  const value = useMemo<Store>(() => ({
    ready,
    demo,
    permissionsDone,
    pins,
    notes,
    shop,
    trails,
    activeTrail,
    here,
    arrival,
    geofenceNote,
    finishPermissions,
    refreshLocation,
    upsertPin: async (pin) => {
      const next = pins.some((item) => item.id === pin.id)
        ? pins.map((item) => (item.id === pin.id ? pin : item))
        : [pin, ...pins];
      await persistPins(next);
    },
    deletePin: async (id) => {
      await persistPins(pins.filter((pin) => pin.id !== id));
    },
    upsertNote: async (note) => {
      const next = notes.some((item) => item.id === note.id)
        ? notes.map((item) => (item.id === note.id ? note : item))
        : [note, ...notes];
      await persistNotes(next);
    },
    deleteNote: async (id) => {
      await persistNotes(notes.filter((note) => note.id !== id));
    },
    dismissArrival: () => setArrival(null),
    startTrail: async () => {
      const place = (await refreshLocation()) ?? here;
      if (!place) throw new Error('Location is needed to start a trail.');
      const trail: Trail = {
        id: newId('trail'),
        name: 'Trail',
        startedAt: new Date().toISOString(),
        endedAt: null,
        points: [{ ...place, at: new Date().toISOString() }],
        waypoints: [],
      };
      setActiveTrail(trail);
      if (!demo) await saveActiveTrail(trail);
      if (Platform.OS !== 'web') {
        await Location.startLocationUpdatesAsync(TRAIL_TASK, {
          accuracy: Location.Accuracy.Balanced,
          distanceInterval: 8,
          timeInterval: 8000,
          pausesUpdatesAutomatically: true,
          showsBackgroundLocationIndicator: true,
          foregroundService: {
            notificationTitle: 'Nudger trail',
            notificationBody: 'Recording your walk back to the truck.',
            notificationColor: '#3CE0FF',
            killServiceOnDestroy: false,
          },
        });
      }
    },
    stopTrail: async () => {
      if (Platform.OS !== 'web') {
        const started = await Location.hasStartedLocationUpdatesAsync(TRAIL_TASK);
        if (started) await Location.stopLocationUpdatesAsync(TRAIL_TASK);
      }
      const current = demo ? activeTrail : (await loadActiveTrail()) ?? activeTrail;
      if (!current) return;
      const finished = { ...current, endedAt: new Date().toISOString() };
      const next = [finished, ...trails.filter((trail) => trail.id !== finished.id)];
      setTrails(next);
      setActiveTrail(null);
      if (!demo) {
        await saveTrails(next);
        await saveActiveTrail(null);
      }
    },
    addWaypoint: async (name) => {
      const place = (await refreshLocation()) ?? here;
      const current = demo ? activeTrail : (await loadActiveTrail()) ?? activeTrail;
      if (!place || !current) return;
      const waypoint: Waypoint = { id: newId('wp'), name, ...place, at: new Date().toISOString() };
      const next = { ...current, waypoints: [...current.waypoints, waypoint] };
      setActiveTrail(next);
      if (!demo) await saveActiveTrail(next);
    },
    renameTrail: async (id, name) => {
      const next = trails.map((trail) => (trail.id === id ? { ...trail, name } : trail));
      setTrails(next);
      if (!demo) await saveTrails(next);
    },
    deleteTrail: async (id) => {
      const next = trails.filter((trail) => trail.id !== id);
      setTrails(next);
      if (!demo) await saveTrails(next);
    },
    selectShop: async (id) => {
      if (id === 'other' && !shop.other) return;
      await commitShop({ ...shop, selectedId: id });
    },
    setShopRadius: async (miles) => {
      await commitShop({ ...shop, radii: { ...shop.radii, [shop.selectedId]: miles } });
    },
    setOtherShop: async (choice) => {
      await commitShop({ ...shop, selectedId: 'other', other: { ...choice, id: 'other' } });
    },
  }), [
    ready, demo, permissionsDone, pins, notes, shop, trails, activeTrail, here, arrival, geofenceNote,
    finishPermissions, refreshLocation, persistPins, persistNotes, commitShop,
  ]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useNudger(): Store {
  const value = useContext(Ctx);
  if (!value) throw new Error('NudgerProvider missing');
  return value;
}
