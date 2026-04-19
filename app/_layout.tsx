import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { Lora_400Regular_Italic, Lora_700Bold } from '@expo-google-fonts/lora';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { hydrateAuthSession, subscribeAuthSession } from '@/store';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
    Lora_700Bold,
    Lora_400Regular_Italic,
  });

  useEffect(() => {
    void hydrateAuthSession();
    return subscribeAuthSession();
  }, []);

  useEffect(() => {
    if (loaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [loaded, fontError]);

  if (!loaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </SafeAreaProvider>
  );
}
