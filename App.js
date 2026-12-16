import React from 'react';
import { StyleSheet, SafeAreaView, BackHandler, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system';

export default function App() {
  const webviewRef = React.useRef(null);
  const canGoBack = React.useRef(false);
  const [htmlContent, setHtmlContent] = React.useState(null);

  React.useEffect(() => {
    (async () => {
      try {
        const asset = Asset.fromModule(require('./assets/site.html'));
        await asset.downloadAsync();
        const text = await FileSystem.readAsStringAsync(asset.localUri);
        setHtmlContent(text);
      } catch (e) {
        console.error('Ошибка чтения site.html:', e);
      }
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

  if (!htmlContent) {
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
      <StatusBar style="light" />
      <WebView
        ref={webviewRef}
        source={{ html: htmlContent, baseUrl: 'https://localhost' }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        onShouldStartLoadWithRequest={(request) => {
          if (
            request.url.startsWith('https://localhost') ||
            request.url.startsWith('about:blank') ||
            request.url.startsWith('data:') ||
            request.url.startsWith('#')
          ) {
            return true;
          }
          return false;
        }}
        onNavigationStateChange={(nav) => {
          canGoBack.current = nav.canGoBack;
        }}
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
  
