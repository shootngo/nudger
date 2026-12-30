import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { StreetMapProps } from './types';

export function StreetMap({ center, markers, circles = [], path = [], onPress, onLongPress }: StreetMapProps) {
  const host = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const pressRef = useRef(onPress);
  const longRef = useRef(onLongPress);
  pressRef.current = onPress;
  longRef.current = onLongPress;

  useEffect(() => {
    if (!host.current || mapRef.current) return;
    const map = L.map(host.current, { zoomControl: true }).setView([center.latitude, center.longitude], 13);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri &mdash; street map',
      maxZoom: 19,
    }).addTo(map);
    map.on('click', (event: L.LeafletMouseEvent) => {
      pressRef.current?.({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    });
    map.on('contextmenu', (event: L.LeafletMouseEvent) => {
      longRef.current?.({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    });
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const timer = setTimeout(() => map.invalidateSize(), 80);
    return () => {
      clearTimeout(timer);
      map.remove();
      mapRef.current = null;
    };
    // Map is created once; later center changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layerRef.current;
    if (!map || !layers) return;
    layers.clearLayers();
    if (path.length > 1) {
      map.fitBounds(
        path.map((point) => [point.latitude, point.longitude] as [number, number]),
        { padding: [28, 28], maxZoom: 15 },
      );
    } else {
      map.setView([center.latitude, center.longitude], map.getZoom() || 13);
    }
    circles.forEach((circle) => {
      L.circle([circle.latitude, circle.longitude], {
        radius: circle.radiusMeters,
        color: circle.active ? '#3ce0ff' : '#5c7388',
        weight: 2,
        fillColor: '#3ce0ff',
        fillOpacity: circle.active ? 0.16 : 0.05,
      }).addTo(layers);
    });
    if (path.length > 1) {
      L.polyline(
        path.map((point) => [point.latitude, point.longitude] as [number, number]),
        { color: '#3ce0ff', weight: 4 },
      ).addTo(layers);
    }
    markers.forEach((marker) => {
      const color =
        marker.kind === 'truck' ? '#3ce0ff' : marker.kind === 'live' ? '#f4fbff' : marker.kind === 'waypoint' ? '#ffb020' : '#e23b4a';
      L.circleMarker([marker.latitude, marker.longitude], {
        radius: 8,
        color: '#f4fbff',
        weight: 2,
        fillColor: color,
        fillOpacity: 1,
      })
        .bindTooltip(marker.title, { permanent: true, direction: 'bottom', className: 'nudger-tip' })
        .addTo(layers);
    });
    map.invalidateSize();
  }, [center, markers, circles, path]);

  return (
    <View style={styles.wrap}>
      <div ref={host} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, overflow: 'hidden', backgroundColor: '#061428' },
});
