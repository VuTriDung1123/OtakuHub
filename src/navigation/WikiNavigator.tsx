import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CharacterDetailScreen } from '../features/gacha/screens/CharacterDetailScreen';
import { CharacterListScreen } from '../features/gacha/screens/CharacterListScreen';
import { GameSelectScreen } from '../features/gacha/screens/GameSelectScreen';
import { WikiStackParamList } from './types';

const Stack = createNativeStackNavigator<WikiStackParamList>();

export function WikiNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GameSelect" component={GameSelectScreen} />
      <Stack.Screen name="CharacterList" component={CharacterListScreen} />
      <Stack.Screen name="CharacterDetail" component={CharacterDetailScreen} />
    </Stack.Navigator>
  );
}
