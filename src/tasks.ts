import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { distanceMeters } from './geo';
import { showReminderNotification } from './notify';
import {
  loadActiveTrail,
  loadNotes,
  loadPins,
  markFired,
  saveActiveTrail,
  shouldFire,
} from './storage';
import { GEOFENCE_TASK, TRAIL_TASK, TrailPoint } from './types';

TaskManager.defineTask(GEOFENCE_TASK, async ({ data, error }) => {
  if (error || !data) return;
  const event = data as {
    eventType: Location.GeofencingEventType;
    region: Location.LocationRegion;
  };
  const pinId = event.region.identifier;
  if (!pinId) return;
  const pins = await loadPins();
  const pin = pins.find((item) => item.id === pinId);
  if (!pin || !pin.enabled) return;

  const kind = event.eventType === Location.GeofencingEventType.Exit ? 'exit' : 'enter';
  if (kind === 'exit' && !pin.notifyOnLeave) return;
  if (!(await shouldFire(pin.id, kind))) return;
  await markFired(pin.id, kind);

  const notes = await loadNotes();
  const openNotes = notes.filter((note) => note.pinId === pin.id && note.status === 'open');
  const noteText = openNotes.length
    ? ` Open shop notes: ${openNotes.map((note) => note.title).join(', ')}.`
    : '';
  const title = kind === 'exit' ? `Leaving ${pin.name}` : `Arrived at ${pin.name}`;
  const body = `${pin.reminder || 'You asked to be reminded here.'}${noteText}`;
  await showReminderNotification(title, body);
});

TaskManager.defineTask(TRAIL_TASK, async ({ data, error }) => {
  if (error || !data) return;
  const payload = data as { locations?: Location.LocationObject[] };
  const locations = payload.locations ?? [];
  if (!locations.length) return;
  const trail = await loadActiveTrail();
  if (!trail || trail.endedAt) return;

  let points = trail.points.slice();
  for (const location of locations) {
    const next: TrailPoint = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      at: new Date(location.timestamp).toISOString(),
      accuracy: location.coords.accuracy,
    };
    if (next.accuracy != null && next.accuracy > 45 && points.length > 0) continue;
    const last = points[points.length - 1];
    if (last) {
      const moved = distanceMeters(last, next);
      const elapsed = new Date(next.at).getTime() - new Date(last.at).getTime();
      const still = moved < 6;
      if (still) continue;
      if (moved < 8 && elapsed < 12000) continue;
    }
    points.push(next);
  }
  if (points.length !== trail.points.length) {
    await saveActiveTrail({ ...trail, points });
  }
});
