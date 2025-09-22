import { Alert } from 'react-native';
import { LocalCrate, SyncItem } from '../types';
import { StorageService } from './storage';
import { SupabaseService } from './supabase';

/**
 * Sync service to handle offline-to-online data synchronization
 */
export class SyncService {
  private static isSyncing = false;

  /**
   * Main sync function that processes all pending items
   */
  static async syncPendingData(showSuccessMessage = true): Promise<{ success: boolean; syncedCount: number }> {
    if (this.isSyncing) {
      console.log('Sync already in progress');
      return { success: false, syncedCount: 0 };
    }

    this.isSyncing = true;
    let syncedCount = 0;

    try {
      // Check internet connectivity
      const isOnline = await SupabaseService.checkConnection();
      if (!isOnline) {
        console.log('No internet connection, skipping sync');
        return { success: false, syncedCount: 0 };
      }

      // Get all pending crates
      const pendingCrates = await StorageService.getLocalCrates();
      const pendingSyncCrates = pendingCrates.filter(
        crate => crate.sync_status === 'pending' || crate.sync_status === 'failed'
      );

      console.log(`Found ${pendingSyncCrates.length} crates to sync`);

      // Sync each crate
      for (const crate of pendingSyncCrates) {
        try {
          await StorageService.updateCrateSyncStatus(crate.id, 'syncing');
          
          const syncResult = await this.syncSingleCrate(crate);
          
          if (syncResult.success) {
            // Mark as synced - this automatically removes it from pending queue
            await StorageService.updateCrateSyncStatus(crate.id, 'synced');
            syncedCount++;
            
            console.log(`Successfully synced crate: ${crate.id}`);
          } else {
            // Mark as failed and increment retry count
            await StorageService.updateCrateSyncStatus(crate.id, 'failed');
            await StorageService.incrementRetryCount(crate.id);
            
            console.error(`Failed to sync crate ${crate.id}: ${syncResult.error}`);
          }
        } catch (error: any) {
          console.error(`Exception syncing crate ${crate.id}:`, error);
          await StorageService.updateCrateSyncStatus(crate.id, 'failed');
        }
      }

      // Update last sync timestamp
      await StorageService.updateLastSyncTime();

      // Show success message if any crates were synced
      if (syncedCount > 0 && showSuccessMessage) {
        Alert.alert(
          '✅ Sync Complete', 
          `${syncedCount} crate${syncedCount > 1 ? 's' : ''} uploaded successfully!`
        );
      }

      return { success: true, syncedCount };
    } catch (error: any) {
      console.error('Error during sync:', error);
      return { success: false, syncedCount };
    } finally {
      this.isSyncing = false;
    }
  }

  /**
   * Sync a single crate (upload image and metadata)
   */
  private static async syncSingleCrate(crate: LocalCrate): Promise<{ success: boolean; error?: string }> {
    try {
      // Validate crate data
      if (!crate.local_image_uri) {
        console.error('Crate missing image URI:', crate.id);
        return { success: false, error: 'Missing image URI' };
      }

      // Step 1: Upload image to Supabase Storage
      const fileName = `${crate.id}_${Date.now()}.jpg`;
      console.log('Uploading image for crate:', crate.id, 'from URI:', crate.local_image_uri);
      
      const imageUploadResult = await SupabaseService.uploadImage(
        crate.local_image_uri,
        fileName,
        'image/jpeg'
      );

      if (!imageUploadResult.success || !imageUploadResult.url) {
        return { success: false, error: imageUploadResult.error || 'Image upload failed' };
      }

      // Step 2: Insert crate metadata with image URL
      const crateData = {
        id: crate.id,
        farmer_id: crate.farmer_id,
        crop_type: crate.crop_type,
        description: crate.description,
        weight: crate.weight,
        image_path: fileName,
        image_url: imageUploadResult.url,
        metadata: crate.metadata,
        status: 'Synced' as const,
      };

      const createResult = await SupabaseService.createCrate(crateData);
      
      if (!createResult.success) {
        return { success: false, error: createResult.error };
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Add a crate to sync queue
   */
  static async addCrateToSyncQueue(crate: LocalCrate): Promise<boolean> {
    const syncItem: SyncItem = {
      type: 'crate',
      data: crate,
      retryCount: 0,
      timestamp: Date.now(),
      crate_id: crate.id,
    };

    return await StorageService.addToSyncQueue(syncItem);
  }

  /**
   * Force sync a specific crate (retry)
   */
  static async retrySync(crateId: string): Promise<boolean> {
    try {
      const crate = await StorageService.getLocalCrate(crateId);
      if (!crate) {
        console.error('Crate not found for retry:', crateId);
        return false;
      }

      // Check internet connectivity
      const isOnline = await SupabaseService.checkConnection();
      if (!isOnline) {
        Alert.alert('No Internet', 'Please check your internet connection and try again.');
        return false;
      }

      // Update status to syncing
      await StorageService.updateCrateSyncStatus(crateId, 'syncing');

      // Attempt sync
      const result = await this.syncSingleCrate(crate);

      if (result.success) {
        await StorageService.updateCrateSyncStatus(crateId, 'synced');
        Alert.alert('✅ Success', 'Crate data uploaded successfully!');
        return true;
      } else {
        await StorageService.updateCrateSyncStatus(crateId, 'failed');
        await StorageService.incrementRetryCount(crateId);
        Alert.alert('❌ Failed', result.error || 'Upload failed. Please try again.');
        return false;
      }
    } catch (error: any) {
      console.error('Error retrying sync:', error);
      await StorageService.updateCrateSyncStatus(crateId, 'failed');
      Alert.alert('❌ Error', 'An error occurred. Please try again.');
      return false;
    }
  }

  /**
   * Check if there are pending items to sync
   */
  static async hasPendingSync(): Promise<boolean> {
    try {
      const pendingCrates = await StorageService.getLocalCrates();
      return pendingCrates.some(crate => crate.sync_status === 'pending' || crate.sync_status === 'failed');
    } catch (error) {
      console.error('Error checking pending sync:', error);
      return false;
    }
  }

  /**
   * Get sync statistics
   */
  static async getSyncStats(): Promise<{
    total: number;
    pending: number;
    synced: number;
    failed: number;
    syncing: number;
  }> {
    try {
      const localCrates = await StorageService.getLocalCrates();
      
      return {
        total: localCrates.length,
        pending: localCrates.filter(c => c.sync_status === 'pending').length,
        synced: localCrates.filter(c => c.sync_status === 'synced').length,
        failed: localCrates.filter(c => c.sync_status === 'failed').length,
        syncing: localCrates.filter(c => c.sync_status === 'syncing').length,
      };
    } catch (error) {
      console.error('Error getting sync stats:', error);
      return { total: 0, pending: 0, synced: 0, failed: 0, syncing: 0 };
    }
  }

  /**
   * Auto sync with retry logic
   */
  static async startAutoSync(): Promise<void> {
    try {
      const hasPending = await this.hasPendingSync();
      if (hasPending) {
        console.log('Starting auto sync...');
        await this.syncPendingData(false); // Don't show success message for auto sync
      }
    } catch (error) {
      console.error('Error in auto sync:', error);
    }
  }
}