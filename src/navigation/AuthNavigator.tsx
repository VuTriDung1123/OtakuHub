import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

function SplashPlaceholder() {
  return (
    <PlaceholderScreen
      title="Otaku Hub"
      subtitle="Đang khởi tạo không gian 2D Sakura của bạn..."
    />
  );
}

function LoginPlaceholder() {
  return (
    <PlaceholderScreen
      title="Đăng nhập"
      subtitle="Màn hình đăng nhập sẽ được hoàn thiện ở Giai đoạn 2."
    />
  );
}

function RegisterPlaceholder() {
  return (
    <PlaceholderScreen
      title="Đăng ký"
      subtitle="Màn hình đăng ký sẽ được hoàn thiện ở Giai đoạn 2."
    />
  );
}

export function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Splash" component={SplashPlaceholder} />
      <Stack.Screen name="Login" component={LoginPlaceholder} />
      <Stack.Screen name="Register" component={RegisterPlaceholder} />
    </Stack.Navigator>
  );
}
