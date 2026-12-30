export type LatLng = {
  latitude: number;
  longitude: number;
};

export type Pin = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  radiusMiles: number;
  reminder: string;
  enabled: boolean;
  notifyOnLeave: boolean;
  createdAt: string;
  isShop?: boolean;
  address?: string;
};

export type Note = {
  id: string;
  date: string;
  title: string;
  detail: string;
  pinId: string | null;
  status: 'open' | 'done';
};

export type TrailPoint = LatLng & {
  at: string;
  accuracy?: number | null;
};

export type Waypoint = LatLng & {
  id: string;
  name: string;
  at: string;
};

export type Trail = {
  id: string;
  name: string;
  startedAt: string;
  endedAt: string | null;
  points: TrailPoint[];
  waypoints: Waypoint[];
};

export type Arrival = {
  pinId: string;
  kind: 'enter' | 'exit';
};

export const MILE_METERS = 1609.344;
export const GEOFENCE_TASK = 'nudger-geofence';
export const TRAIL_TASK = 'nudger-trail';
export const ANDROID_GEOFENCE_LIMIT = 100;
export const IOS_GEOFENCE_LIMIT = 20;
