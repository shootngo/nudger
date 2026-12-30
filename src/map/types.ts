import { LatLng } from '../types';

export type MapMarker = LatLng & {
  id: string;
  title: string;
  kind?: 'pin' | 'truck' | 'waypoint' | 'live';
};

export type MapCircle = LatLng & {
  id: string;
  radiusMeters: number;
  active: boolean;
};

export type StreetMapProps = {
  center: LatLng;
  markers: MapMarker[];
  circles?: MapCircle[];
  path?: LatLng[];
  zoom?: number;
  onPress?: (point: LatLng) => void;
  onLongPress?: (point: LatLng) => void;
};
