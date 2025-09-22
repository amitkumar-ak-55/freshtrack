/**
 * Debug utilities for FreshTrack app
 */

import { Alert } from 'react-native';
import { StorageService } from '../services/storage';
import { SupabaseService } from '../services/supabase';

export class DebugUtils {
  
  /**
   * Show debug menu with common actions
   */
  static showDebugMenu(): void {
    Alert.alert(
      '🐛 Debug Menu',
      'Choose a debug action:',
      [
        {
          text: 'Test Database',
          onPress: () => this.testDatabase(),
        },
        {
          text: 'Test Storage',
          onPress: () => this.testStorage(),
        },
        {
          text: 'Clear Storage',
          onPress: () => this.clearStorage(),
        },
        {
          text: 'Show Storage Data',
          onPress: () => this.showStorageData(),
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  }
  
  /**
   * Test database access and RLS policies
   */
  static async testDatabase(): Promise<void> {
    try {
      const result = await SupabaseService.testDatabaseAccess();
      Alert.alert(
        result.success ? '✅ Database Test' : '❌ Database Test',
        result.message
      );
      console.log('Database test result:', result);
    } catch (error) {
      Alert.alert('❌ Database Test Error', `${error}`);
    }
  }
  
  /**
   * Test storage access and policies  
   */
  static async testStorage(): Promise<void> {
    try {
      const result = await SupabaseService.testStorageAccess();
      Alert.alert(
        result.success ? '✅ Storage Test' : '❌ Storage Test', 
        result.message
      );
      console.log('Storage test result:', result);
    } catch (error) {
      Alert.alert('❌ Storage Test Error', `${error}`);
    }
  }
  
  /**
   * Clear all local storage
   */
  static async clearStorage(): Promise<void> {
    try {
      const success = await StorageService.clearAllData();
      Alert.alert(
        success ? '✅ Success' : '❌ Error',
        success ? 'Storage cleared successfully!' : 'Failed to clear storage'
      );
    } catch (error) {
      Alert.alert('❌ Error', `Failed to clear storage: ${error}`);
    }
  }
  
  /**
   * Test Supabase connection
   */
  static async testConnection(): Promise<void> {
    try {
      const isConnected = await SupabaseService.checkConnection();
      Alert.alert(
        isConnected ? '✅ Connected' : '❌ Disconnected',
        isConnected ? 'Supabase connection is working!' : 'Failed to connect to Supabase'
      );
    } catch (error) {
      Alert.alert('❌ Connection Error', `${error}`);
    }
  }
  
  /**
   * Show current storage data
   */
  static async showStorageData(): Promise<void> {
    try {
      const crates = await StorageService.getLocalCrates();
      const syncQueue = await StorageService.getSyncQueue();
      const lastSync = await StorageService.getLastSyncTime();
      
      Alert.alert(
        '📊 Storage Data',
        `Local Crates: ${crates.length}
Sync Queue: ${syncQueue.length}
Last Sync: ${lastSync ? new Date(lastSync).toLocaleString() : 'Never'}`
      );
    } catch (error) {
      Alert.alert('❌ Error', `Failed to get storage data: ${error}`);
    }
  }
}