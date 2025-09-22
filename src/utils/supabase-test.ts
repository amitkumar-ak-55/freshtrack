/**
 * Supabase Connection Test
 * Run this to verify your Supabase configuration is working
 */

import { ENV } from '../config/env';
import { SupabaseService } from '../services/supabase';

export class SupabaseTest {
  
  /**
   * Test basic connection to Supabase
   */
  static async testConnection(): Promise<void> {
    console.log('🧪 Testing Supabase Connection...');
    console.log(`📡 URL: ${ENV.SUPABASE_URL}`);
    console.log(`🔑 Key: ${ENV.SUPABASE_ANON_KEY.substring(0, 20)}...`);
    
    try {
      const isConnected = await SupabaseService.checkConnection();
      
      if (isConnected) {
        console.log('✅ Connection successful!');
        await this.testDatabaseOperations();
      } else {
        console.log('❌ Connection failed!');
        console.log('🔍 Please check your credentials and internet connection');
      }
    } catch (error) {
      console.error('💥 Connection test failed:', error);
      this.printTroubleshootingTips();
    }
  }
  
  /**
   * Test basic database operations
   */
  static async testDatabaseOperations(): Promise<void> {
    console.log('\n🧪 Testing Database Operations...');
    
    try {
      // Test creating a sample crate
      const testCrate = {
        id: `test-${Date.now()}`,
        farmer_id: 'test-farmer',
        crop_type: 'Test Crop',
        description: 'Test crate for connection verification',
        weight: 10.5,
        image_path: null,
        image_url: null,
        metadata: { test: true },
        status: 'Synced' as const,
      };
      
      const createResult = await SupabaseService.createCrate(testCrate);
      
      if (createResult.success) {
        console.log('✅ Database create test passed!');
        
        // Test reading the crate back
        const crate = await SupabaseService.getCrate(testCrate.id);
        if (crate) {
          console.log('✅ Database read test passed!');
          console.log('🎉 All tests successful! Your Supabase setup is working correctly.');
        } else {
          console.log('⚠️  Database read test failed!');
        }
      } else {
        console.log('❌ Database create test failed:', createResult.error);
        this.printDatabaseTroubleshootingTips();
      }
    } catch (error) {
      console.error('💥 Database test failed:', error);
      this.printDatabaseTroubleshootingTips();
    }
  }
  
  /**
   * Print troubleshooting tips for connection issues
   */
  static printTroubleshootingTips(): void {
    console.log('\n🔧 Troubleshooting Tips:');
    console.log('1. Verify your Supabase URL and anon key in src/config/env.ts');
    console.log('2. Check your internet connection');
    console.log('3. Ensure your Supabase project is active');
    console.log('4. Verify the project URL format: https://your-id.supabase.co');
    console.log('5. Make sure your anon key is valid and not expired');
  }
  
  /**
   * Print troubleshooting tips for database issues
   */
  static printDatabaseTroubleshootingTips(): void {
    console.log('\n🔧 Database Troubleshooting Tips:');
    console.log('1. Run the SQL commands from database-setup.sql in your Supabase SQL Editor');
    console.log('2. Check if the "crates" table exists in your database');
    console.log('3. Verify Row Level Security (RLS) policies allow public access');
    console.log('4. Check the database logs in your Supabase dashboard');
    console.log('5. Ensure the table schema matches the expected structure');
  }
}

// Auto-run test in development
if (__DEV__) {
  // Run the test after a short delay to let the app initialize
  setTimeout(() => {
    SupabaseTest.testConnection();
  }, 2000);
}