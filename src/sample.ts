export type Pin = {
  id: string;
  name: string;
  place: string;
  reminder: string;
  radiusMiles: number;
  enabled: boolean;
  notifyOnLeave: boolean;
  /** Position on the mock Memphis map, 0–100. */
  x: number;
  y: number;
};

export type MaintenanceNote = {
  id: string;
  date: string;
  title: string;
  detail: string;
  pinName: string | null;
  status: 'open' | 'done';
};

export const samplePins: Pin[] = [
  {
    id: 'dobbs',
    name: 'Dobbs Peterbilt',
    place: 'Memphis, TN',
    reminder: 'Ask about the marker light and the front-end alignment.',
    radiusMiles: 1,
    enabled: true,
    notifyOnLeave: false,
    x: 46,
    y: 38,
  },
  {
    id: 'home',
    name: 'Home',
    place: 'Memphis, TN',
    reminder: 'Call the house when you pull in.',
    radiusMiles: 1,
    enabled: true,
    notifyOnLeave: true,
    x: 74,
    y: 22,
  },
  {
    id: 'ta',
    name: 'TA West Memphis',
    place: 'West Memphis, AR',
    reminder: 'Fuel up and grab a shower if the lot is open.',
    radiusMiles: 2,
    enabled: false,
    notifyOnLeave: false,
    x: 24,
    y: 28,
  },
];

export const sampleNotes: MaintenanceNote[] = [
  {
    id: 'n1',
    date: 'Dec 28, 2026',
    title: 'Marker light out',
    detail: 'Left rear marker is dark. Mention it at the shop.',
    pinName: 'Dobbs Peterbilt',
    status: 'open',
  },
  {
    id: 'n2',
    date: 'Dec 22, 2026',
    title: 'Front end alignment',
    detail: 'Pulls right above 55. Book the alignment while you are in Memphis.',
    pinName: 'Dobbs Peterbilt',
    status: 'open',
  },
  {
    id: 'n3',
    date: 'Dec 18, 2026',
    title: 'Exhaust light',
    detail: 'Check-engine / exhaust light came on outside Little Rock. Still on.',
    pinName: null,
    status: 'open',
  },
];

export const draftPin = {
  name: 'Dobbs Peterbilt',
  reminder: 'Ask about the marker light and the front-end alignment.',
  radiusMiles: 1,
  search: 'Dobbs Peterbilt, Memphis, TN',
};
