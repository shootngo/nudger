import { distanceMeters } from './geo';
import { LatLng } from './types';

export type SearchHit = {
  name: string;
  latitude: number;
  longitude: number;
};

export type SearchSuggestion = {
  text: string;
  magicKey: string;
};

type EsriCandidate = {
  address?: string;
  location?: { x: number; y: number };
  attributes?: { PlaceName?: string; Place_addr?: string };
};

function labelFor(candidate: EsriCandidate): string {
  const place = candidate.attributes?.PlaceName?.trim();
  const address = candidate.attributes?.Place_addr?.trim() || candidate.address?.trim();
  if (place && address && !address.toLowerCase().includes(place.toLowerCase())) {
    return `${place}, ${address}`;
  }
  return address || place || 'Match';
}

const NEARBY_METERS = 160000;

async function searchEsri(query: string, bias: LatLng | null): Promise<SearchHit[]> {
  const params = new URLSearchParams({
    f: 'json',
    singleLine: query,
    // Ask for more than the five shown so a nearby match can outrank a distant one.
    maxLocations: bias ? '15' : '5',
    outFields: 'PlaceName,Place_addr',
  });
  if (bias) params.set('location', `${bias.longitude},${bias.latitude}`);
  const response = await fetch(
    `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?${params.toString()}`,
  );
  if (!response.ok) throw new Error('Address search failed');
  const body = (await response.json()) as {
    candidates?: Array<EsriCandidate & { score?: number }>;
    error?: unknown;
  };
  if (body.error) throw new Error('Address search failed');
  const hits = (body.candidates ?? [])
    .filter((candidate) => candidate.location && Number.isFinite(candidate.location.x) && Number.isFinite(candidate.location.y))
    .map((candidate) => ({
      name: labelFor(candidate),
      latitude: candidate.location!.y,
      longitude: candidate.location!.x,
      score: candidate.score ?? 0,
    }));
  const ranked = bias
    ? hits.slice().sort((a, b) => {
        const aNear = distanceMeters(bias, a) <= NEARBY_METERS ? 1 : 0;
        const bNear = distanceMeters(bias, b) <= NEARBY_METERS ? 1 : 0;
        if (aNear !== bNear) return bNear - aNear;
        if (b.score !== a.score) return b.score - a.score;
        return distanceMeters(bias, a) - distanceMeters(bias, b);
      })
    : hits;
  return ranked.slice(0, 5).map(({ name, latitude, longitude }) => ({ name, latitude, longitude }));
}

async function searchNominatim(query: string): Promise<SearchHit[]> {
  const url =
    'https://nominatim.openstreetmap.org/search?format=json&limit=5&q=' + encodeURIComponent(query);
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Nudger/1.0.1 (location reminders; shootngo)',
    },
  });
  if (!response.ok) throw new Error('Address search failed');
  const rows = (await response.json()) as Array<{ display_name: string; lat: string; lon: string }>;
  return rows.map((row) => ({
    name: row.display_name,
    latitude: Number(row.lat),
    longitude: Number(row.lon),
  }));
}

export async function suggestAddresses(text: string, bias: LatLng | null): Promise<SearchSuggestion[]> {
  const trimmed = text.trim();
  if (trimmed.length < 3) return [];
  const params = new URLSearchParams({
    f: 'json',
    maxSuggestions: '5',
    text: trimmed,
  });
  if (bias) params.set('location', `${bias.longitude},${bias.latitude}`);
  const response = await fetch(
    `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?${params.toString()}`,
  );
  if (!response.ok) throw new Error('Suggestion search failed');
  const body = (await response.json()) as {
    suggestions?: Array<{ text?: string; magicKey?: string; isCollection?: boolean }>;
    error?: unknown;
  };
  if (body.error) throw new Error('Suggestion search failed');
  return (body.suggestions ?? [])
    .filter((item) => item.text && item.magicKey && !item.isCollection)
    .map((item) => ({ text: item.text!, magicKey: item.magicKey! }));
}

export async function resolveSuggestion(suggestion: SearchSuggestion, bias: LatLng | null): Promise<SearchHit | null> {
  const params = new URLSearchParams({
    f: 'json',
    magicKey: suggestion.magicKey,
    singleLine: suggestion.text,
    maxLocations: '1',
    outFields: 'PlaceName,Place_addr',
  });
  if (bias) params.set('location', `${bias.longitude},${bias.latitude}`);
  const response = await fetch(
    `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?${params.toString()}`,
  );
  if (!response.ok) throw new Error('Address search failed');
  const body = (await response.json()) as { candidates?: EsriCandidate[]; error?: unknown };
  if (body.error) throw new Error('Address search failed');
  const candidate = (body.candidates ?? []).find(
    (item) => item.location && Number.isFinite(item.location.x) && Number.isFinite(item.location.y),
  );
  if (!candidate?.location) return null;
  return {
    name: labelFor(candidate) === 'Match' ? suggestion.text : labelFor(candidate),
    latitude: candidate.location.y,
    longitude: candidate.location.x,
  };
}

export async function searchAddress(query: string, bias: LatLng | null = null): Promise<SearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  try {
    const esri = await searchEsri(trimmed, bias);
    if (esri.length) return esri;
  } catch {
    // Fall through to Nominatim when Esri is unreachable or returns an error.
  }
  return searchNominatim(trimmed);
}
