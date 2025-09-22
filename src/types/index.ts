// TypeScript definitions for FreshTrack app
export interface Crate {
  id: string;
  farmer_id: string;
  crop_type: string;
  description: string;
  weight: number;
  image_path: string | null;
  image_url: string | null;
  metadata: Record<string, any> | null;
  status: 'Created' | 'Synced' | 'Failed';
  created_at: string;
}

export interface LocalCrate extends Omit<Crate, 'image_url'> {
  local_image_uri: string;
  sync_status: 'pending' | 'syncing' | 'synced' | 'failed' | 'offline_only';
  retry_count: number;
}

export interface SyncItem {
  type: 'crate' | 'image';
  data: any;
  retryCount: number;
  timestamp: number;
  crate_id: string;
}

export interface QRData {
  type: 'freshtrack_crate';
  crate_id: string;
  version: '1.0';
}

export type Language = 'en' | 'od';

export interface Translation {
  // Navigation
  home: string;
  createCrate: string;
  scanQR: string;
  history: string;
  
  // Form fields
  cropType: string;
  description: string;
  weight: string;
  takePhoto: string;
  save: string;
  
  // Status messages
  saved: string;
  syncing: string;
  synced: string;
  failed: string;
  pending: string;
  
  // Actions
  retry: string;
  done: string;
  cancel: string;
  
  // Placeholders
  enterCropType: string;
  enterDescription: string;
  enterWeight: string;
  
  // Consumer view
  crateDetails: string;
  farmer: string;
  createdOn: string;
  
  // Camera
  takePhotoInstruction: string;
  retakePhoto: string;
}