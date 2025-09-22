import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { QRDisplayScreen } from '../src/screens/QRDisplayScreen';

export default function QRDisplay() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  console.log('🔍 QRDisplay route params raw:', params);
  console.log('🔍 crateData type:', typeof params.crateData);
  console.log('🔍 crateData value:', params.crateData);
  
  // Create navigation object compatible with our QRDisplayScreen
  const navigation = {
    navigate: (routeName: string, navigationParams?: any) => {
      if (routeName === 'CreateCrate') {
        router.push('/create-crate');
      } else {
        router.push('/(tabs)');
      }
    },
    reset: (options: any) => {
      if (options.routes?.[0]?.name === 'Home') {
        router.replace('/(tabs)');
      }
    },
  };

  // Handle crateData safely - it should now be a JSON string
  let parsedCrateData = null;
  if (params.crateData) {
    try {
      // Parse the JSON string back to object
      parsedCrateData = JSON.parse(params.crateData as string);
      console.log('✅ Successfully parsed crateData:', parsedCrateData);
    } catch (error) {
      console.error('❌ Failed to parse crateData JSON:', error);
      console.log('📝 Raw crateData:', params.crateData);
      // Fallback: check if it's already an object (shouldn't happen now)
      if (typeof params.crateData === 'object') {
        parsedCrateData = params.crateData;
        console.log('🔄 Used crateData as object directly');
      }
    }
  }

  const route = {
    params: {
      crateId: params.crateId as string,
      crateData: parsedCrateData,
    },
  };

  return <QRDisplayScreen navigation={navigation} route={route} />;
}