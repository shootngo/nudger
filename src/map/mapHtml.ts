export const MAP_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    html, body, #map { margin: 0; height: 100%; background: #061428; }
    .leaflet-container { background: #061428; font-family: sans-serif; }
    .pin { width: 18px; height: 18px; border-radius: 9px; border: 2px solid #ffd0d4; background: #e23b4a; }
    .pin.off { background: #5c7388; border-color: #c9d3dc; }
    .truck { width: 18px; height: 18px; border-radius: 4px; background: #3ce0ff; border: 2px solid #f4fbff; }
    .live { width: 16px; height: 16px; border-radius: 8px; background: #f4fbff; border: 3px solid #3ce0ff; }
    .way { width: 14px; height: 14px; border-radius: 7px; background: #ffb020; border: 2px solid #fff; }
    .lbl { color: #f4fbff; font-weight: 700; font-size: 12px; text-shadow: 0 1px 3px #040e1c; white-space: nowrap; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const map = L.map('map', { zoomControl: true }).setView([35.117, -90.025], 13);
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
      attribution: 'Tiles &copy; Esri',
      maxZoom: 19
    }).addTo(map);
    const layers = L.layerGroup().addTo(map);
    function send(type, latlng) {
      const payload = JSON.stringify({ type, latitude: latlng.lat, longitude: latlng.lng });
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(payload);
    }
    map.on('click', (e) => send('press', e.latlng));
    map.on('contextmenu', (e) => send('longpress', e.latlng));
    window.updateMap = function(state) {
      layers.clearLayers();
      if (state.center) {
        map.setView([state.center.latitude, state.center.longitude], state.zoom || 13);
      } else if (state.path && state.path.length > 1) {
        map.fitBounds(state.path.map((p) => [p.latitude, p.longitude]), { padding: [28, 28], maxZoom: 15 });
      }
      (state.circles || []).forEach((circle) => {
        L.circle([circle.latitude, circle.longitude], {
          radius: circle.radiusMeters,
          color: circle.active ? '#3ce0ff' : '#5c7388',
          weight: 2,
          fillColor: '#3ce0ff',
          fillOpacity: circle.active ? 0.16 : 0.05
        }).addTo(layers);
      });
      if (state.path && state.path.length > 1) {
        L.polyline(state.path.map((p) => [p.latitude, p.longitude]), { color: '#3ce0ff', weight: 4 }).addTo(layers);
      }
      (state.markers || []).forEach((marker) => {
        const cls = marker.kind === 'truck' ? 'truck' : marker.kind === 'live' ? 'live' : marker.kind === 'waypoint' ? 'way' : 'pin';
        const icon = L.divIcon({ className: '', html: '<div class="' + cls + '"></div><div class="lbl">' + marker.title + '</div>', iconSize: [18, 18], iconAnchor: [9, 9] });
        L.marker([marker.latitude, marker.longitude], { icon }).addTo(layers);
      });
      setTimeout(() => map.invalidateSize(), 50);
    };
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ready' }));
  </script>
</body>
</html>`;
