import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ReadingLogScreen } from '../features/manga/screens/ReadingLogScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/profile/screens/SettingsScreen';
import { PostDetailScreen } from '../features/social/screens/PostDetailScreen';
import { ProfileStackParamList } from './types';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

export function ProfileNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen
        name="PostDetail"
        component={PostDetailScreen as React.ComponentType<any>}
      />
      <Stack.Screen name="ReadingLog" component={ReadingLogScreen} />
    </Stack.Navigator>
  );
}
