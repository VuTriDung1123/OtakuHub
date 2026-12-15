import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AnimeDetailScreen } from '../features/anime/screens/AnimeDetailScreen';
import { ExploreScreen } from '../features/anime/screens/ExploreScreen';
import { SearchScreen } from '../features/anime/screens/SearchScreen';
import { ReadingLogScreen } from '../features/manga/screens/ReadingLogScreen';
import { ExploreStackParamList } from './types';

const Stack = createNativeStackNavigator<ExploreStackParamList>();

export function ExploreNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ExploreHome" component={ExploreScreen} />
      <Stack.Screen name="AnimeSearch" component={SearchScreen} />
      <Stack.Screen name="AnimeDetail" component={AnimeDetailScreen} />
      <Stack.Screen name="ReadingLog" component={ReadingLogScreen} />
    </Stack.Navigator>
  );
}
