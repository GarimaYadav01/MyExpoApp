import OfflineBanner from '@/components/OfflineBanner';
import {
  cancelInactivityReminder,
  requestNotificationPermissions,
  scheduleInactivityReminder,
} from '@/services/notifications';
import { useAppStore } from '@/store/useAppStore';
import { useAuthStore } from '@/store/useAuthStore';
import NetInfo from '@react-native-community/netinfo';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const loaded = true;

  const { restoreSession, isAuthenticated, isLoading } = useAuthStore();
  const { hydrate, setOffline, updateLastOpened } = useAppStore();

  useEffect(() => {
    const init = async () => {
      await Promise.all([restoreSession(), hydrate()]);
      await requestNotificationPermissions();
    };
    init();
  }, []);

  useEffect(() => {
    if (loaded && !isLoading) {
      SplashScreen.hideAsync();
    }
  }, [loaded, isLoading]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOffline(!state.isConnected);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleAppStateChange = async (nextState: AppStateStatus) => {
      if (nextState === 'active') {
        await cancelInactivityReminder();
        await updateLastOpened();
      } else if (nextState === 'background' || nextState === 'inactive') {
        await scheduleInactivityReminder();
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    updateLastOpened();
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!isLoading && loaded) {
      if (isAuthenticated) {
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    }
  }, [isAuthenticated, isLoading, loaded]);

  if (!loaded || isLoading) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider value={DefaultTheme}>
          <OfflineBanner />
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="course/[id]" options={{ headerShown: false, presentation: 'card' }} />
            <Stack.Screen name="course/webview/[id]" options={{ headerShown: false, presentation: 'card' }} />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
