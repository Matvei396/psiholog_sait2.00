import React from 'react';
import { StyleSheet, SafeAreaView, BackHandler, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import { Asset } from 'expo-asset';

export default function App() {
  const webviewRef = React.useRef(null);
  const canGoBack = React.useRef(false);
  const [localUri, setLocalUri] = React.useState(null);

  React.useEffect(() => {
    (async () => {
      const asset = Asset.fromModule(require('./assets/site.html'));
      await asset.downloadAsync();
      setLocalUri(asset.localUri || asset.uri);
    })();
  }, []);

  React.useEffect(() => {
    const onBackPress = () => {
      if (canGoBack.current && webviewRef.current) {
        webviewRef.current.goBack();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  if (!localUri) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#ffffff" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <WebView
        ref={webviewRef}
        source={{ uri: localUri }}
        originWhitelist={['*']}
        onNavigationStateChange={(nav) => { canGoBack.current = nav.canGoBack; }}
        style={styles.webview}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#5b4fe0' },
  webview: { flex: 1, backgroundColor: 'transparent' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
