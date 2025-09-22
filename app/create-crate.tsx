import { useRouter } from 'expo-router';
import React from 'react';
import { CreateCrateScreen } from '../src/screens/CreateCrateScreen';

export default function CreateCrate() {
  const router = useRouter();
  
  // Create navigation object compatible with our CreateCrateScreen
  const navigation = {
    navigate: (routeName: string, params?: any) => {
      if (routeName === 'QRDisplay') {
        // Serialize complex objects to avoid [object Object] issue
        const serializedParams = {
          crateId: params?.crateId,
          crateData: params?.crateData ? JSON.stringify(params.crateData) : null,
        };
        console.log('📤 Serializing navigation params:', serializedParams);
        router.push({
          pathname: '/qr-display',
          params: serializedParams,
        });
      } else if (routeName === 'Home') {
        router.push('/(tabs)');
      } else {
        router.push(`/${routeName.toLowerCase()}` as any);
      }
    },
    goBack: () => router.back(),
    reset: (options: any) => {
      if (options.routes?.[0]?.name === 'Home') {
        router.replace('/(tabs)');
      }
    },
  };

  return <CreateCrateScreen navigation={navigation} />;
}