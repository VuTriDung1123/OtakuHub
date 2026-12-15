import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  Compass,
  Flame,
  MessageCircleHeart,
  Swords,
  UserRound,
} from 'lucide-react-native';
import { PlaceholderScreen } from '../components/PlaceholderScreen';
import { useAppTheme } from '../theme';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type TabIconProps = { color: string; size: number };

const renderFeedIcon = ({ color, size }: TabIconProps) => (
  <Flame color={color} size={size} />
);
const renderExploreIcon = ({ color, size }: TabIconProps) => (
  <Compass color={color} size={size} />
);
const renderWikiIcon = ({ color, size }: TabIconProps) => (
  <Swords color={color} size={size} />
);
const renderChatIcon = ({ color, size }: TabIconProps) => (
  <MessageCircleHeart color={color} size={size} />
);
const renderProfileIcon = ({ color, size }: TabIconProps) => (
  <UserRound color={color} size={size} />
);

function FeedPlaceholder() {
  return (
    <PlaceholderScreen
      title="Bảng tin"
      subtitle="Mạng xã hội cộng đồng 2D đang sẵn sàng."
    />
  );
}

function ExplorePlaceholder() {
  return (
    <PlaceholderScreen
      title="Khám phá Anime & Manga"
      subtitle="Dữ liệu Jikan API v4 & Nhật ký cá nhân."
    />
  );
}

function WikiPlaceholder() {
  return (
    <PlaceholderScreen
      title="Gacha Wiki"
      subtitle="Arknights: Endfield, Uma Musume & Honkai: Star Rail."
    />
  );
}

function ChatPlaceholder() {
  return (
    <PlaceholderScreen
      title="Trò chuyện"
      subtitle="Hội thoại 1-1 và phòng chat nhóm thời gian thực."
    />
  );
}

function ProfilePlaceholder() {
  return (
    <PlaceholderScreen
      title="Trang cá nhân"
      subtitle="Hồ sơ, bài đăng và nhật ký xem/đọc yêu thích."
    />
  );
}

export function MainTabNavigator() {
  const { colors } = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}>
      <Tab.Screen
        name="FeedTab"
        component={FeedPlaceholder}
        options={{ title: 'Feed', tabBarIcon: renderFeedIcon }}
      />
      <Tab.Screen
        name="ExploreTab"
        component={ExplorePlaceholder}
        options={{ title: 'Explore', tabBarIcon: renderExploreIcon }}
      />
      <Tab.Screen
        name="WikiTab"
        component={WikiPlaceholder}
        options={{ title: 'Wiki', tabBarIcon: renderWikiIcon }}
      />
      <Tab.Screen
        name="ChatTab"
        component={ChatPlaceholder}
        options={{ title: 'Chat', tabBarIcon: renderChatIcon }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfilePlaceholder}
        options={{ title: 'Profile', tabBarIcon: renderProfileIcon }}
      />
    </Tab.Navigator>
  );
}
