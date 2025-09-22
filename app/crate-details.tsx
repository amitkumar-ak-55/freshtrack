import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { CrateDetailsScreen } from '../src/screens/CrateDetailsScreen';

export default function CrateDetails() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Create navigation object compatible with our CrateDetailsScreen
  const navigation = {
    goBack: () => router.back(),
  };

  const route = {
    params: {
      crateId: params.crateId as string,
      source: params.source as 'scanner' | 'history',
    },
  };

  return <CrateDetailsScreen navigation={navigation} route={route} />;
}