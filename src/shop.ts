import { Pin } from './types';

export type ShopId = 'dobbs' | 'rush' | 'kenworth' | 'other';

export type ShopChoice = {
  id: ShopId;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export const BUILTIN_SHOPS: ShopChoice[] = [
  {
    id: 'dobbs',
    name: 'Dobbs Peterbilt',
    address: '1745 E Brooks Rd, Memphis, TN 38116',
    latitude: 35.060254,
    longitude: -90.005462,
  },
  {
    id: 'rush',
    name: 'Rush Truck Centers – Memphis',
    address: '1750 E Brooks Rd (service)',
    latitude: 35.062168,
    longitude: -90.00643,
  },
  {
    id: 'kenworth',
    name: 'MHC Kenworth – Memphis',
    address: '3068 Millbranch Rd, Memphis, TN 38116',
    latitude: 35.0639,
    longitude: -90.0063,
  },
];

export type ShopState = {
  selectedId: ShopId;
  radii: Record<string, number>;
  other?: ShopChoice;
};

export const SHOP_PIN_ID = 'shop-pin';

export function defaultShopState(): ShopState {
  return { selectedId: 'dobbs', radii: { dobbs: 1, rush: 1, kenworth: 1, other: 1 } };
}

export function selectedShop(state: ShopState): ShopChoice {
  if (state.selectedId === 'other' && state.other) return state.other;
  return BUILTIN_SHOPS.find((shop) => shop.id === state.selectedId) ?? BUILTIN_SHOPS[0];
}

export function shopRadius(state: ShopState): number {
  return state.radii[state.selectedId] ?? 1;
}

export function shopReminder(name: string): string {
  return `At ${name} — check your shop notes`;
}

/** Keep one enabled shop pin for the current selection. Other pins are left alone. */
export function applyShopPin(pins: Pin[], state: ShopState): Pin[] {
  const shop = selectedShop(state);
  const existing = pins.find((pin) => pin.id === SHOP_PIN_ID || pin.isShop);
  const next: Pin = {
    id: existing?.id ?? SHOP_PIN_ID,
    name: shop.name,
    address: shop.address,
    latitude: shop.latitude,
    longitude: shop.longitude,
    radiusMiles: shopRadius(state),
    reminder: shopReminder(shop.name),
    enabled: true,
    notifyOnLeave: existing?.notifyOnLeave ?? false,
    isShop: true,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
  };
  const withoutShop = pins.filter((pin) => pin.id !== next.id && !pin.isShop);
  return [next, ...withoutShop];
}

export function shopPin(pins: Pin[]): Pin | undefined {
  return pins.find((pin) => pin.isShop || pin.id === SHOP_PIN_ID);
}
