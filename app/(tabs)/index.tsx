import { useRouter } from 'expo-router';
import React from 'react';
import { HomeScreen } from '../../src/screens/HomeScreen';

export default function Home() {
  const router = useRouter();
  
  // Create navigation object compatible with our HomeScreen
  const navigation = {
    navigate: (routeName: string, params?: any) => {
      switch (routeName) {
        case 'CreateCrate':
          router.push('/create-crate');
          break;
        case 'History':
          router.push('/history');
          break;
        case 'Scanner':
          router.push('/scanner');
          break;
        default:
          router.push(`/${routeName.toLowerCase()}` as any);
      }
    },
  };

  return <HomeScreen navigation={navigation} />;
}
