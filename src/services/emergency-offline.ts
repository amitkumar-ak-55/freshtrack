/**
 * Emergency Offline-First Solution
 * This bypasses Supabase sync issues and creates a fully functional offline app
 */

import { Alert } from 'react-native';
import { StorageService } from '../services/storage';
import { LocalCrate } from '../types';

export class EmergencyOfflineService {
  
  /**
   * Create crate without any sync - pure offline
   */
  static async createOfflineCrate(crate: LocalCrate): Promise<{ success: boolean; error?: string }> {
    try {
      console.log('💾 Creating offline crate:', crate.id);
      
      // Save to local storage only
      const saved = await StorageService.saveLocalCrate(crate);
      
      if (!saved) {
        return { success: false, error: 'Failed to save locally' };
      }
      
      // Mark as offline-only (no sync needed)
      const offlineCrate: LocalCrate = {
        ...crate,
        sync_status: 'offline_only',
        status: 'Created'
      };
      
      await StorageService.saveLocalCrate(offlineCrate);
      
      console.log('✅ Offline crate created successfully');
      return { success: true };
      
    } catch (error: any) {
      console.error('❌ Error creating offline crate:', error);
      return { success: false, error: error.message };
    }
  }
  
  /**
   * Get offline crates for QR generation and display
   */
  static async getOfflineCrates(): Promise<LocalCrate[]> {
    try {
      const crates = await StorageService.getLocalCrates();
      console.log(`📱 Found ${crates.length} offline crates`);
      return crates;
    } catch (error) {
      console.error('❌ Error getting offline crates:', error);
      return [];
    }
  }
  
  /**
   * Generate QR data for offline crate
   */
  static generateOfflineQRData(crate: LocalCrate): string {
    const qrData = {
      type: 'freshtrack_offline_crate',
      crate_id: crate.id,
      farmer_id: crate.farmer_id,
      crop_type: crate.crop_type,
      description: crate.description,
      weight: crate.weight,
      created_at: crate.created_at,
      version: '1.0',
      mode: 'offline'
    };
    
    return JSON.stringify(qrData);
  }
  
  /**
   * Show offline mode notification
   */
  static showOfflineModeAlert(): void {
    Alert.alert(
      '📱 Offline Mode',
      'Your crate has been saved locally! QR codes will work for local scanning. Cloud sync is disabled to avoid errors.',
      [{ text: 'Got it!', style: 'default' }]
    );
  }
  
  /**
   * Disable all sync operations
   */
  static async disableSync(): Promise<void> {
    try {
      // Clear sync queue to stop retry attempts
      const crates = await StorageService.getLocalCrates();
      for (const crate of crates) {
        if (crate.sync_status === 'pending') {
          const updatedCrate = {
            ...crate,
            sync_status: 'offline_only' as LocalCrate['sync_status']
          };
          await StorageService.saveLocalCrate(updatedCrate);
        }
      }
      console.log('🛑 Sync disabled - app is now offline-only');
    } catch (error) {
      console.error('Error disabling sync:', error);
    }
  }
}