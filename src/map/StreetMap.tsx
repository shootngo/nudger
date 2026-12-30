import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { MAP_HTML } from './mapHtml';
import { StreetMapProps } from './types';

export function StreetMap({
  center,
  markers,
  circles = [],
  path = [],
  zoom = 13,
  onPress,
  onLongPress,
}: StreetMapProps) {
  const webRef = useRef<WebView>(null);
  const loaded = useRef(false);
  const pending = useRef<string | null>(null);
  const [readyTick, setReadyTick] = useState(0);
  const state = useMemo(
    () => JSON.stringify({ center, markers, circles, path, zoom }),
    [center, markers, circles, path, zoom],
  );

  const push = (payload: string) => {
    if (!loaded.current) {
      pending.current = payload;
      return;
    }
    webRef.current?.injectJavaScript(`window.updateMap(${payload}); true;`);
  };

  useEffect(() => {
    push(state);
  }, [state, readyTick]);

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as {
        type: string;
        latitude?: number;
        longitude?: number;
      };
      if (message.type === 'ready') {
        loaded.current = true;
        const next = pending.current ?? state;
        pending.current = null;
        webRef.current?.injectJavaScript(`window.updateMap(${next}); true;`);
        setReadyTick((tick) => tick + 1);
        return;
      }
      if (message.latitude == null || message.longitude == null) return;
      const point = { latitude: message.latitude, longitude: message.longitude };
      if (message.type === 'longpress') onLongPress?.(point);
      else onPress?.(point);
    } catch {
      // Ignore malformed map messages.
    }
  };

  return (
    <View style={styles.wrap}>
      <WebView
        ref={webRef}
        originWhitelist={['*']}
        source={{ html: MAP_HTML }}
        onMessage={onMessage}
        style={styles.map}
        javaScriptEnabled
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, overflow: 'hidden', backgroundColor: '#061428' },
  map: { flex: 1, backgroundColor: '#061428' },
});
