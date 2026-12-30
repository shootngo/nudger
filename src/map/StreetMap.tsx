import { useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { MAP_HTML } from './mapHtml';
import { StreetMapProps } from './types';

export function StreetMap({ center, markers, circles = [], path = [], onPress, onLongPress }: StreetMapProps) {
  const webRef = useRef<WebView>(null);
  const state = useMemo(
    () => JSON.stringify({ center, markers, circles, path, zoom: 13 }),
    [center, markers, circles, path],
  );

  const push = () => {
    webRef.current?.injectJavaScript(`window.updateMap(${state}); true;`);
  };

  const onMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as {
        type: string;
        latitude: number;
        longitude: number;
      };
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
        onLoadEnd={push}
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
