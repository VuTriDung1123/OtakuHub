import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { EditProfileScreen } from '../features/profile/screens/EditProfileScreen';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { SettingsScreen } from '../features/profile/screens/SettingsScreen';
import { ProfileStackParamList } from './types';

const Stack = createNativeStackNavigator<ProfileStackParamList>();

function PostDetailStub() {
  return (
    <PlaceholderScreen
      title="Chi tiết bài viết"
      subtitle="Sẽ được kích hoạt đầy đủ ở Giai đoạn 3."
    />
  );
}

function ReadingLogStub() {
  return (
    <PlaceholderScreen
      title="Nhật ký xem / đọc"
      subtitle="Sẽ được kích hoạt đầy đủ ở Giai đoạn 4."
    />
  );
}

export function ProfileNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ProfileHome" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailStub} />
      <Stack.Screen name="ReadingLog" component={ReadingLogStub} />
    </Stack.Navigator>
  );
}
