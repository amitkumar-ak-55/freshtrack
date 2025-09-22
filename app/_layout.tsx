import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { TranslationProvider } from '../src/contexts/TranslationContext';
import { SupabaseService } from '../src/services/supabase';
import { SyncService } from '../src/services/sync';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const [appState, setAppState] = useState(AppState.currentState);

  useEffect(() => {
    // Auto sync when app becomes active
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (appState.match(/inactive|background/) && nextAppState === 'active') {
        // App has come to the foreground - try to sync
        console.log('App came to foreground, attempting sync...');
        
        try {
          const isOnline = await SupabaseService.checkConnection();
          if (isOnline) {
            await SyncService.startAutoSync();
          }
        } catch (error) {
          console.error('Error during background sync:', error);
        }
      }
      setAppState(nextAppState);
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);

    return () => subscription.remove();
  }, [appState]);

  // Initial sync attempt when app loads
  useEffect(() => {
    const performInitialSync = async () => {
      try {
        // Small delay to let the app fully load
        setTimeout(async () => {
          const isOnline = await SupabaseService.checkConnection();
          if (isOnline) {
            const hasPending = await SyncService.hasPendingSync();
            if (hasPending) {
              console.log('Found pending data, starting initial sync...');
              await SyncService.startAutoSync();
            }
          }
        }, 2000);
      } catch (error) {
        console.error('Error during initial sync:', error);
      }
    };

    performInitialSync();
  }, []);

  return (
    <TranslationProvider>
      <ThemeProvider value={DefaultTheme}>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="create-crate" options={{ headerShown: false, title: 'Create Crate' }} />
          <Stack.Screen name="qr-display" options={{ headerShown: false, title: 'QR Code' }} />
          <Stack.Screen name="scanner" options={{ headerShown: false, title: 'Scan QR' }} />
          <Stack.Screen name="crate-details" options={{ headerShown: false, title: 'Crate Details' }} />
          <Stack.Screen name="history" options={{ headerShown: false, title: 'History' }} />
        </Stack>
        <StatusBar style="auto" />
      </ThemeProvider>
    </TranslationProvider>
  );
}
