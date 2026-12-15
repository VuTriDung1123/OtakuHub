import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProfileScreen } from '../features/profile/screens/ProfileScreen';
import { CreatePostScreen } from '../features/social/screens/CreatePostScreen';
import { FeedScreen } from '../features/social/screens/FeedScreen';
import { PostDetailScreen } from '../features/social/screens/PostDetailScreen';
import { FeedStackParamList } from './types';

const Stack = createNativeStackNavigator<FeedStackParamList>();

export function FeedNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="FeedList" component={FeedScreen} />
      <Stack.Screen name="CreatePost" component={CreatePostScreen} />
      <Stack.Screen name="PostDetail" component={PostDetailScreen} />
      <Stack.Screen
        name="UserProfile"
        component={ProfileScreen as React.ComponentType<any>}
      />
    </Stack.Navigator>
  );
}
