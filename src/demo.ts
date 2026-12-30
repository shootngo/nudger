import { Note, Pin, Trail } from './types';

export const DEMO_CENTER = { latitude: 35.117, longitude: -90.025 };

export const demoPins: Pin[] = [
  {
    id: 'dobbs',
    name: 'Dobbs Peterbilt',
    address: '1745 E Brooks Rd, Memphis, TN 38116',
    latitude: 35.060254,
    longitude: -90.005462,
    radiusMiles: 1,
    reminder: 'At Dobbs — check your shop notes',
    enabled: true,
    notifyOnLeave: false,
    isShop: true,
    createdAt: '2026-12-20T12:00:00.000Z',
  },
  {
    id: 'home',
    name: 'Home',
    latitude: 35.1495,
    longitude: -90.049,
    radiusMiles: 1,
    reminder: 'Call the house when you pull in.',
    enabled: true,
    notifyOnLeave: true,
    createdAt: '2026-12-18T12:00:00.000Z',
  },
  {
    id: 'ta',
    name: 'TA West Memphis',
    latitude: 35.1464,
    longitude: -90.1845,
    radiusMiles: 2,
    reminder: 'Fuel up and grab a shower if the lot is open.',
    enabled: false,
    notifyOnLeave: false,
    createdAt: '2026-12-12T12:00:00.000Z',
  },
];

export const demoNotes: Note[] = [
  {
    id: 'n1',
    date: 'Dec 28, 2026',
    title: 'Marker light out',
    detail: 'Left rear marker is dark. Mention it at the shop.',
    pinId: 'dobbs',
    status: 'open',
  },
  {
    id: 'n2',
    date: 'Dec 22, 2026',
    title: 'Front end alignment',
    detail: 'Pulls right above 55. Book the alignment while you are in Memphis.',
    pinId: 'dobbs',
    status: 'open',
  },
  {
    id: 'n3',
    date: 'Dec 18, 2026',
    title: 'Exhaust light',
    detail: 'Check-engine / exhaust light came on outside Little Rock. Still on.',
    pinId: null,
    status: 'open',
  },
];

export const demoTrail: Trail = {
  id: 'trail-demo',
  name: 'Stand walk',
  startedAt: '2026-12-27T13:10:00.000Z',
  endedAt: '2026-12-27T13:42:00.000Z',
  points: [
    { latitude: 35.2012, longitude: -89.8721, at: '2026-12-27T13:10:00.000Z' },
    { latitude: 35.2024, longitude: -89.8712, at: '2026-12-27T13:16:00.000Z' },
    { latitude: 35.2036, longitude: -89.8698, at: '2026-12-27T13:22:00.000Z' },
    { latitude: 35.2048, longitude: -89.8684, at: '2026-12-27T13:30:00.000Z' },
    { latitude: 35.2055, longitude: -89.8671, at: '2026-12-27T13:42:00.000Z' },
  ],
  waypoints: [
    {
      id: 'wp-stand',
      name: 'Stand',
      latitude: 35.2055,
      longitude: -89.8671,
      at: '2026-12-27T13:42:00.000Z',
    },
    {
      id: 'wp-feeder',
      name: 'Feeder',
      latitude: 35.2036,
      longitude: -89.8698,
      at: '2026-12-27T13:22:00.000Z',
    },
  ],
};
