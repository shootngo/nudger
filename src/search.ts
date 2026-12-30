export type SearchHit = {
  name: string;
  latitude: number;
  longitude: number;
};

export async function searchAddress(query: string): Promise<SearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url =
    'https://nominatim.openstreetmap.org/search?format=json&limit=5&q=' +
    encodeURIComponent(trimmed);
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'Nudger/1.0 (location reminders; shootngo)',
    },
  });
  if (!response.ok) {
    throw new Error('Address search failed');
  }
  const rows = (await response.json()) as Array<{ display_name: string; lat: string; lon: string }>;
  return rows.map((row) => ({
    name: row.display_name,
    latitude: Number(row.lat),
    longitude: Number(row.lon),
  }));
}
