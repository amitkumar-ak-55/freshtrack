import { createClient } from '@supabase/supabase-js';
import { decode as base64ToArrayBuffer } from 'base64-arraybuffer';
import * as FileSystem from 'expo-file-system/legacy';
import 'react-native-url-polyfill/auto';
import { ENV } from '../config/env';
import { Crate } from '../types';

// Create Supabase client with environment configuration
export const supabase = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

// Database operations
export class SupabaseService {
  
  /**
   * Insert a new crate record into the database
   */
  static async createCrate(crate: Omit<Crate, 'created_at'>): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('crates')
        .insert([{
          id: crate.id,
          farmer_id: crate.farmer_id,
          crop_type: crate.crop_type,
          description: crate.description,
          weight: crate.weight,
          image_path: crate.image_path,
          image_url: crate.image_url,
          metadata: crate.metadata,
          status: crate.status,
        }]);

      if (error) {
        console.error('Error creating crate:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      console.error('Exception creating crate:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Get a crate by ID
   */
  static async getCrate(crateId: string): Promise<{ success: boolean; data?: Crate; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('crates')
        .select('*')
        .eq('id', crateId)
        .single();

      if (error) {
        console.error('Error fetching crate:', error);
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (error: any) {
      console.error('Exception fetching crate:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Update crate with image URL after successful upload
   */
  static async updateCrateImageUrl(crateId: string, imageUrl: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('crates')
        .update({ 
          image_url: imageUrl,
          status: 'Synced'
        })
        .eq('id', crateId);

      if (error) {
        console.error('Error updating crate image URL:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: any) {
      console.error('Exception updating crate image URL:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Upload image to Supabase Storage using expo-file-system and base64-arraybuffer
   */
  static async uploadImage(
    imageUri: string, 
    fileName: string, 
    contentType: string = 'image/jpeg'
  ): Promise<{ success: boolean; url?: string; error?: string }> {
    try {
      console.log('Starting image upload with expo-file-system:', fileName);
      
      // Validate image URI
      if (!imageUri || imageUri.trim() === '') {
        return { success: false, error: 'Invalid image URI' };
      }

      // Check if file exists
      const fileInfo = await FileSystem.getInfoAsync(imageUri);
      if (!fileInfo.exists) {
        return { success: false, error: 'Image file does not exist' };
      }

      // Read the image file as base64 string
      const base64String = await FileSystem.readAsStringAsync(imageUri, {
        encoding: 'base64',
      });

      // Convert base64 to ArrayBuffer
      const arrayBuffer = base64ToArrayBuffer(base64String);
      
      console.log(`Image file size: ${fileInfo.size} bytes, converted to ArrayBuffer: ${arrayBuffer.byteLength} bytes`);

      // Upload to storage using the ArrayBuffer
      const { data, error } = await supabase.storage
        .from('crate-images')
        .upload(fileName, arrayBuffer, {
          contentType,
          upsert: false,
        });

      if (error) {
        console.error('Error uploading image:', error);
        return { success: false, error: error.message };
      }

      // Get public URL
      const { data: publicData } = supabase.storage
        .from('crate-images')
        .getPublicUrl(data.path);

      console.log('Image uploaded successfully:', publicData.publicUrl);
      return { 
        success: true, 
        url: publicData.publicUrl 
      };
    } catch (error: any) {
      console.error('Exception uploading image:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Check network connectivity by making a simple request
   */
  static async checkConnection(): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('crates')
        .select('count')
        .limit(1);
      
      return !error;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get all crates for a farmer (for history view)
   */
  static async getFarmerCrates(farmerId: string): Promise<{ success: boolean; data?: Crate[]; error?: string }> {
    try {
      const { data, error } = await supabase
        .from('crates')
        .select('*')
        .eq('farmer_id', farmerId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching farmer crates:', error);
        return { success: false, error: error.message };
      }

      return { success: true, data: data || [] };
    } catch (error: any) {
      console.error('Exception fetching farmer crates:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Debug method to test database connectivity and permissions
   */
  static async testDatabaseAccess(): Promise<{ success: boolean; message: string; data?: any }> {
    try {
      console.log('🧪 Testing database access...');
      
      // Test 1: Basic connection
      const { data: connectionTest, error: connectionError } = await supabase
        .from('crates')
        .select('count(*)', { count: 'exact' })
        .limit(0);
        
      if (connectionError) {
        return { 
          success: false, 
          message: `Connection failed: ${connectionError.message}` 
        };
      }
      
      // Test 2: Try to insert a test record
      const testCrate = {
        id: `test-${Date.now()}`,
        farmer_id: 'test-farmer',
        crop_type: 'Test Crop',
        description: 'Test Description',
        weight: 1.0,
        image_path: null,
        image_url: null,
        metadata: { test: true },
        status: 'Synced'
      };
      
      const { data: insertData, error: insertError } = await supabase
        .from('crates')
        .insert([testCrate])
        .select();
        
      if (insertError) {
        return { 
          success: false, 
          message: `Insert failed: ${insertError.message}`,
          data: { insertError }
        };
      }
      
      // Test 3: Clean up test record
      await supabase.from('crates').delete().eq('id', testCrate.id);
      
      return { 
        success: true, 
        message: 'Database access test passed!',
        data: { connectionTest, insertData }
      };
      
    } catch (error: any) {
      return { 
        success: false, 
        message: `Test exception: ${error.message}`,
        data: { error }
      };
    }
  }

  /**
   * Debug method to test storage access
   */
  static async testStorageAccess(): Promise<{ success: boolean; message: string }> {
    try {
      console.log('🧪 Testing storage access...');
      
      // Test storage bucket access
      const { data: buckets, error: bucketError } = await supabase
        .storage
        .listBuckets();
        
      if (bucketError) {
        return { 
          success: false, 
          message: `Storage access failed: ${bucketError.message}` 
        };
      }
      
      const crateImagesBucket = buckets.find(b => b.id === 'crate-images');
      if (!crateImagesBucket) {
        return { 
          success: false, 
          message: 'crate-images bucket not found' 
        };
      }
      
      return { 
        success: true, 
        message: `Storage test passed! Found ${buckets.length} buckets including crate-images` 
      };
      
    } catch (error: any) {
      return { 
        success: false, 
        message: `Storage test exception: ${error.message}` 
      };
    }
  }
}