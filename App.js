import React from 'react';
import { StyleSheet, SafeAreaView, BackHandler, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { StatusBar } from 'expo-status-bar';
import { Asset } from 'expo-asset';

function readLocalFile(uri) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.onload = () => resolve(xhr.responseText);
    xhr.onerror = () => reject(new Error('Failed to load local asset'));
    xhr.open('GET', uri);
    xhr.send();
  });
}

export default function App() {
  const webviewRef = React.useRef(null);
  const canGoBack = React.useRef(false);
  const [htmlContent, setHtmlContent] = React.useState(null);

  React.useEffect(() => {
    (async () => {
      try {
        const asset = Asset.fromModule(require('./assets/site.html'));
        await asset.downloadAsync();
        const uri = asset.localUri || asset.uri;
        const text = await readLocalFile(uri);
        setHtmlContent(text);
      } catch (e) {
        console.error('Ошибка загрузки HTML:', e);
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
        source={{ html: htmlContent, baseUrl: '' }}
        originWhitelist={['*']}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        onShouldStartLoadWithRequest={(request) => {
          if (
            request.url.startsWith('about:blank') ||
            request.url.startsWith('data:') ||
            request.url.startsWith('file://')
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
