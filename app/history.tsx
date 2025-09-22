import { useRouter } from 'expo-router';
import React from 'react';
import { HistoryScreen } from '../src/screens/HistoryScreen';

export default function History() {
  const router = useRouter();
  
  // Create navigation object compatible with our HistoryScreen
  const navigation = {
    navigate: (routeName: string, params?: any) => {
      if (routeName === 'CreateCrate') {
        router.push('/create-crate');
      } else if (routeName === 'CrateDetails') {
        router.push({
          pathname: '/crate-details',
          params,
        });
      } else {
        router.push('/(tabs)');
      }
    },
  };

  return <HistoryScreen navigation={navigation} />;
}