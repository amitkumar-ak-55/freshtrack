import AsyncStorage from '@react-native-async-storage/async-storage';
import { Language, LocalCrate, SyncItem } from '../types';
import { DEFAULTS, STORAGE_KEYS } from '../utils/constants';

/**
 * Storage service for offline-first functionality
 */
export class StorageService {

  /**
   * Save a crate locally for offline access
   */
  static async saveLocalCrate(crate: LocalCrate): Promise<boolean> {
    try {
      const existingCrates = await this.getLocalCrates();
      const updatedCrates = [...existingCrates.filter(c => c.id !== crate.id), crate];
      
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_CRATES, JSON.stringify(updatedCrates));
      return true;
    } catch (error) {
      console.error('Error saving local crate:', error);
      return false;
    }
  }

  /**
   * Get all locally stored crates
   */
  static async getLocalCrates(): Promise<LocalCrate[]> {
    try {
      const cratesData = await AsyncStorage.getItem(STORAGE_KEYS.PENDING_CRATES);
      if (!cratesData) {
        return [];
      }
      
      // Safe JSON parsing with validation
      try {
        const parsed = JSON.parse(cratesData);
        if (Array.isArray(parsed)) {
          return parsed;
        } else {
          console.warn('Invalid crates data format, resetting...');
          await AsyncStorage.removeItem(STORAGE_KEYS.PENDING_CRATES);
          return [];
        }
      } catch (jsonError) {
        console.error('JSON parse error for crates data:', jsonError);
        console.log('Corrupted data:', cratesData.substring(0, 100) + '...');
        // Clear corrupted data
        await AsyncStorage.removeItem(STORAGE_KEYS.PENDING_CRATES);
        return [];
      }
    } catch (error) {
      console.error('Error getting local crates:', error);
      return [];
    }
  }

  /**
   * Get a specific local crate by ID
   */
  static async getLocalCrate(crateId: string): Promise<LocalCrate | null> {
    try {
      const crates = await this.getLocalCrates();
      return crates.find(crate => crate.id === crateId) || null;
    } catch (error) {
      console.error('Error getting local crate:', error);
      return null;
    }
  }

  /**
   * Update sync status of a local crate
   */
  static async updateCrateSyncStatus(
    crateId: string, 
    syncStatus: LocalCrate['sync_status']
  ): Promise<boolean> {
    try {
      const crates = await this.getLocalCrates();
      const updatedCrates = crates.map(crate => 
        crate.id === crateId ? { ...crate, sync_status: syncStatus } : crate
      );
      
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_CRATES, JSON.stringify(updatedCrates));
      return true;
    } catch (error) {
      console.error('Error updating crate sync status:', error);
      return false;
    }
  }

  /**
   * Remove a crate from local storage (after successful sync)
   */
  static async removeLocalCrate(crateId: string): Promise<boolean> {
    try {
      const crates = await this.getLocalCrates();
      const filteredCrates = crates.filter(crate => crate.id !== crateId);
      
      await AsyncStorage.setItem(STORAGE_KEYS.PENDING_CRATES, JSON.stringify(filteredCrates));
      return true;
    } catch (error) {
      console.error('Error removing local crate:', error);
      return false;
    }
  }

  /**
   * Add item to sync queue
   */
  static async addToSyncQueue(item: SyncItem): Promise<boolean> {
    try {
      const existingQueue = await this.getSyncQueue();
      const updatedQueue = [...existingQueue.filter(i => i.crate_id !== item.crate_id), item];
      
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(updatedQueue));
      return true;
    } catch (error) {
      console.error('Error adding to sync queue:', error);
      return false;
    }
  }

  /**
   * Get sync queue
   */
  static async getSyncQueue(): Promise<SyncItem[]> {
    try {
      const queueData = await AsyncStorage.getItem(STORAGE_KEYS.SYNC_QUEUE);
      if (!queueData) {
        return [];
      }
      
      // Safe JSON parsing with validation
      try {
        const parsed = JSON.parse(queueData);
        if (Array.isArray(parsed)) {
          return parsed;
        } else {
          console.warn('Invalid sync queue data format, resetting...');
          await AsyncStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
          return [];
        }
      } catch (jsonError) {
        console.error('JSON parse error for sync queue:', jsonError);
        console.log('Corrupted queue data:', queueData.substring(0, 100) + '...');
        // Clear corrupted data
        await AsyncStorage.removeItem(STORAGE_KEYS.SYNC_QUEUE);
        return [];
      }
    } catch (error) {
      console.error('Error getting sync queue:', error);
      return [];
    }
  }

  /**
   * Remove item from sync queue
   */
  static async removeFromSyncQueue(crateId: string): Promise<boolean> {
    try {
      const queue = await this.getSyncQueue();
      const filteredQueue = queue.filter(item => item.crate_id !== crateId);
      
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(filteredQueue));
      return true;
    } catch (error) {
      console.error('Error removing from sync queue:', error);
      return false;
    }
  }

  /**
   * Increment retry count for a sync item
   */
  static async incrementRetryCount(crateId: string): Promise<boolean> {
    try {
      const queue = await this.getSyncQueue();
      const updatedQueue = queue.map(item => 
        item.crate_id === crateId 
          ? { ...item, retryCount: item.retryCount + 1 }
          : item
      );
      
      await AsyncStorage.setItem(STORAGE_KEYS.SYNC_QUEUE, JSON.stringify(updatedQueue));
      return true;
    } catch (error) {
      console.error('Error incrementing retry count:', error);
      return false;
    }
  }

  /**
   * Get or generate farmer ID
   */
  static async getFarmerId(): Promise<string> {
    try {
      let farmerId = await AsyncStorage.getItem(STORAGE_KEYS.FARMER_ID);
      
      if (!farmerId) {
        // Generate a unique farmer ID based on timestamp
        const timestamp = Date.now().toString();
        farmerId = `farmer_${timestamp.slice(-8)}`;
        await AsyncStorage.setItem(STORAGE_KEYS.FARMER_ID, farmerId);
      }
      
      return farmerId;
    } catch (error) {
      console.error('Error getting farmer ID:', error);
      return DEFAULTS.FARMER_ID;
    }
  }

  /**
   * Save selected language
   */
  static async saveLanguage(language: Language): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LANGUAGE, language);
      return true;
    } catch (error) {
      console.error('Error saving language:', error);
      return false;
    }
  }

  /**
   * Get saved language
   */
  static async getLanguage(): Promise<Language> {
    try {
      const language = await AsyncStorage.getItem(STORAGE_KEYS.LANGUAGE);
      return (language as Language) || DEFAULTS.LANGUAGE;
    } catch (error) {
      console.error('Error getting language:', error);
      return DEFAULTS.LANGUAGE;
    }
  }

  /**
   * Update last sync timestamp
   */
  static async updateLastSyncTime(): Promise<boolean> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.LAST_SYNC, Date.now().toString());
      return true;
    } catch (error) {
      console.error('Error updating last sync time:', error);
      return false;
    }
  }

  /**
   * Get last sync timestamp
   */
  static async getLastSyncTime(): Promise<number | null> {
    try {
      const timestamp = await AsyncStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return timestamp ? parseInt(timestamp) : null;
    } catch (error) {
      console.error('Error getting last sync time:', error);
      return null;
    }
  }

  /**
   * Clear all local data (for testing/reset purposes)
   */
  static async clearAllData(): Promise<boolean> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.PENDING_CRATES,
        STORAGE_KEYS.SYNC_QUEUE,
        STORAGE_KEYS.LAST_SYNC,
      ]);
      return true;
    } catch (error) {
      console.error('Error clearing data:', error);
      return false;
    }
  }
}