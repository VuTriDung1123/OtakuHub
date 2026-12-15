import React, { useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookOpen,
  Edit3,
  Heart,
  MessageCircle,
  Settings,
} from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorRetryView,
  SakuraButton,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { ProfileStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import {
  ProfilePostItem,
  ProfileTrackerItem,
  userApi,
} from '../../../services/userApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import {
  MEDIA_TYPE_LABELS,
  POST_CATEGORY_MAP,
  TRACKER_STATUS_OPTIONS,
} from '../../../utils/constants';
import { formatRelativeTime } from '../../../utils/formatDate';

type Nav = NativeStackNavigationProp<ProfileStackParamList, 'ProfileHome'>;
type Route = RouteProp<ProfileStackParamList, 'ProfileHome'>;

export function ProfileScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const currentUser = useAuthStore(s => s.user);

  const targetUserId = route.params?.userId || currentUser?.id;
  const isOwnProfile = !route.params?.userId || route.params.userId === currentUser?.id;

  const [activeTab, setActiveTab] = useState<'posts' | 'tracker'>('posts');

  const profileQuery = useQuery({
    queryKey: ['user-profile', targetUserId],
    queryFn: () => userApi.getUserProfile(targetUserId!),
    enabled: Boolean(targetUserId),
  });

  if (profileQuery.isLoading) {
    return (
      <ScreenContainer>
        <SkeletonCardList count={3} />
      </ScreenContainer>
    );
  }

  if (profileQuery.isError || !profileQuery.data) {
    return (
      <ScreenContainer>
        <ErrorRetryView
          message={extractApiError(profileQuery.error)}
          onRetry={() => profileQuery.refetch()}
        />
      </ScreenContainer>
    );
  }

  const profile = profileQuery.data;

  const renderHeader = () => (
    <View>
      <View style={styles.coverWrapper}>
        {profile.coverUrl ? (
          <Image source={{ uri: profile.coverUrl }} style={styles.coverImage} />
        ) : (
          <View
            style={[
              styles.coverPlaceholder,
              { backgroundColor: colors.primaryLight },
            ]}
          />
        )}

        <View style={styles.coverTopBar}>
          {!isOwnProfile ? (
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[styles.iconPill, { backgroundColor: colors.surface }]}>
              <ArrowLeft size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : (
            <View />
          )}

          {isOwnProfile ? (
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={[styles.iconPill, { backgroundColor: colors.surface }]}>
              <Settings size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.profileBody}>
        <View style={styles.avatarRow}>
          <View
            style={[
              styles.avatarRing,
              { backgroundColor: colors.background },
            ]}>
            <Avatar uri={profile.avatarUrl} name={profile.username} size={84} />
          </View>

          {isOwnProfile ? (
            <SakuraButton
              title="Chỉnh sửa"
              variant="secondary"
              size="sm"
              icon={<Edit3 size={14} color={colors.primary} />}
              onPress={() => navigation.navigate('EditProfile')}
            />
          ) : null}
        </View>

        <Text style={[typography.h2, { color: colors.textPrimary }]}>
          {profile.username}
        </Text>

        {profile.bio ? (
          <Text
            style={[
              typography.body,
              styles.bio,
              { color: colors.textSecondary },
            ]}>
            {profile.bio}
          </Text>
        ) : (
          <Text
            style={[
              typography.caption,
              styles.bio,
              { color: colors.textSecondary },
            ]}>
            Chưa có tiểu sử 2D ✨
          </Text>
        )}

        {profile.interests.length > 0 ? (
          <View style={styles.interestsRow}>
            {profile.interests.map(tag => (
              <Badge key={tag} label={`#${tag}`} />
            ))}
          </View>
        ) : null}

        <Card style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={[typography.h2, { color: colors.primary }]}>
              {profile._count.posts}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Bài viết
            </Text>
          </View>
          <View
            style={[styles.statDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.statItem}>
            <Text style={[typography.h2, { color: colors.primary }]}>
              {profile._count.mediaTrackers}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Nhật ký 2D
            </Text>
          </View>
        </Card>

        <View
          style={[
            styles.segmentBar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <TouchableOpacity
            onPress={() => setActiveTab('posts')}
            style={[
              styles.segmentBtn,
              activeTab === 'posts' && { backgroundColor: colors.primary },
            ]}>
            <Text
              style={[
                typography.bodyBold,
                {
                  color:
                    activeTab === 'posts'
                      ? colors.textOnPrimary
                      : colors.textSecondary,
                },
              ]}>
              Bài viết ({profile.posts.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('tracker')}
            style={[
              styles.segmentBtn,
              activeTab === 'tracker' && { backgroundColor: colors.primary },
            ]}>
            <Text
              style={[
                typography.bodyBold,
                {
                  color:
                    activeTab === 'tracker'
                      ? colors.textOnPrimary
                      : colors.textSecondary,
                },
              ]}>
              Nhật ký ({profile.mediaTrackers.length})
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderPostItem = ({ item }: { item: ProfilePostItem }) => {
    const cat = POST_CATEGORY_MAP[item.category];
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('PostDetail', { postId: item.id })}
        style={styles.listItemPadding}>
        <Card>
          <View style={styles.postHeader}>
            <Badge label={cat.label} color={cat.color} />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {formatRelativeTime(item.createdAt)}
            </Text>
          </View>
          <Text
            style={[
              typography.body,
              styles.postContent,
              { color: colors.textPrimary },
            ]}
            numberOfLines={4}>
            {item.content}
          </Text>
          {item.imageUrls[0] ? (
            <Image
              source={{ uri: item.imageUrls[0] }}
              style={styles.postThumb}
            />
          ) : null}
          <View style={styles.postStats}>
            <View style={styles.inlineStat}>
              <Heart
                size={15}
                color={item.isLiked ? colors.primary : colors.textSecondary}
              />
              <Text
                style={[
                  typography.caption,
                  styles.inlineStatText,
                  { color: colors.textSecondary },
                ]}>
                {item.likesCount}
              </Text>
            </View>
            <View style={styles.inlineStat}>
              <MessageCircle size={15} color={colors.textSecondary} />
              <Text
                style={[
                  typography.caption,
                  styles.inlineStatText,
                  { color: colors.textSecondary },
                ]}>
                {item.commentsCount}
              </Text>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  };

  const renderTrackerItem = ({ item }: { item: ProfileTrackerItem }) => {
    const statusInfo =
      TRACKER_STATUS_OPTIONS.find(s => s.key === item.status) ||
      TRACKER_STATUS_OPTIONS[0];
    return (
      <View style={styles.listItemPadding}>
        <Card style={styles.trackerCard}>
          {item.coverUrl ? (
            <Image
              source={{ uri: item.coverUrl }}
              style={styles.trackerCover}
            />
          ) : (
            <View
              style={[
                styles.trackerCover,
                styles.trackerCoverFallback,
                { backgroundColor: colors.primarySoft },
              ]}>
              <BookOpen size={20} color={colors.primary} />
            </View>
          )}
          <View style={styles.trackerInfo}>
            <Text
              style={[typography.subtitle, { color: colors.textPrimary }]}
              numberOfLines={1}>
              {item.title}
            </Text>
            <View style={styles.trackerBadges}>
              <Badge label={MEDIA_TYPE_LABELS[item.mediaType]} />
              <Badge label={statusInfo.label} color={statusInfo.color} />
            </View>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              Tiến độ: {item.progress}
              {item.totalUnits ? ` / ${item.totalUnits}` : ''}{' '}
              {item.personalScore ? `• ★ ${item.personalScore}/10` : ''}
            </Text>
          </View>
        </Card>
      </View>
    );
  };

  return (
    <ScreenContainer edges={['top']}>
      {activeTab === 'posts' ? (
        <FlatList
          data={profile.posts}
          keyExtractor={item => item.id}
          ListHeaderComponent={renderHeader}
          renderItem={renderPostItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => profileQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Chưa có bài viết nào"
              subtitle="Chia sẻ review Anime hoặc khoe nhân vật Gacha ngay!"
            />
          }
        />
      ) : (
        <FlatList
          data={profile.mediaTrackers}
          keyExtractor={item => item.id}
          ListHeaderComponent={renderHeader}
          renderItem={renderTrackerItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={profileQuery.isRefetching}
              onRefresh={() => profileQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Nhật ký đang trống"
              subtitle="Vào tab Explore để lưu Anime/Manga/Light Novel yêu thích."
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  coverWrapper: {
    height: 150,
    position: 'relative',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  coverPlaceholder: {
    width: '100%',
    height: '100%',
  },
  coverTopBar: {
    position: 'absolute',
    top: spacing.md,
    left: spacing.lg,
    right: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconPill: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileBody: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  avatarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: -42,
    marginBottom: spacing.sm,
  },
  avatarRing: {
    padding: 4,
    borderRadius: 46,
  },
  bio: {
    marginTop: spacing.xs,
  },
  interestsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
  },
  segmentBar: {
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    padding: 4,
    marginTop: spacing.lg,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: spacing.xxxl,
  },
  listItemPadding: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  postContent: {
    marginBottom: spacing.sm,
  },
  postThumb: {
    width: '100%',
    height: 170,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
  },
  postStats: {
    flexDirection: 'row',
    gap: spacing.lg,
  },
  inlineStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  inlineStatText: {
    marginLeft: 5,
  },
  trackerCard: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackerCover: {
    width: 56,
    height: 78,
    borderRadius: radius.sm,
  },
  trackerCoverFallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackerInfo: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 6,
  },
  trackerBadges: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
});
