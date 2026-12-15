import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import {
  InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { PenSquare, Sparkles } from 'lucide-react-native';
import {
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { FeedStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import {
  PaginatedResponse,
  postApi,
  PostItem,
} from '../../../services/postApi';
import { radius, shadows, spacing, typography, useAppTheme } from '../../../theme';
import { POST_CATEGORIES, PostCategory } from '../../../utils/constants';
import { PostCard } from '../components/PostCard';

type Nav = NativeStackNavigationProp<FeedStackParamList, 'FeedList'>;

export function FeedScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();

  const [selectedCategory, setSelectedCategory] = useState<'ALL' | PostCategory>(
    'ALL',
  );

  const queryKey = useMemo(
    () => ['posts-feed', selectedCategory] as const,
    [selectedCategory],
  );

  const feedQuery = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      postApi.listPosts({
        category: selectedCategory === 'ALL' ? undefined : selectedCategory,
        cursor: pageParam,
        limit: 15,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const posts = useMemo(
    () => feedQuery.data?.pages.flatMap(page => page.items) ?? [],
    [feedQuery.data],
  );

  // Optimistic Like/Unlike mutation (SRS FR-SOC-04)
  const likeMutation = useMutation({
    mutationFn: (postId: string) => postApi.toggleLike(postId),
    onMutate: async postId => {
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<InfiniteData<PaginatedResponse<PostItem>>>(
          queryKey,
        );

      queryClient.setQueryData<InfiniteData<PaginatedResponse<PostItem>>>(
        queryKey,
        old => {
          if (!old) {
            return old;
          }
          return {
            ...old,
            pages: old.pages.map(page => ({
              ...page,
              items: page.items.map(item =>
                item.id === postId
                  ? {
                      ...item,
                      isLiked: !item.isLiked,
                      likesCount: Math.max(
                        0,
                        item.likesCount + (item.isLiked ? -1 : 1),
                      ),
                    }
                  : item,
              ),
            })),
          };
        },
      );

      return { previous };
    },
    onError: (_err, _postId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKey, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (postId: string) => postApi.deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
    onError: err => {
      Alert.alert('Không thể xóa bài viết', extractApiError(err));
    },
  });

  const renderCategoryBar = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipScroll}>
      {POST_CATEGORIES.map(cat => {
        const active = selectedCategory === cat.key;
        return (
          <TouchableOpacity
            key={cat.key}
            activeOpacity={0.8}
            onPress={() => setSelectedCategory(cat.key)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? colors.primary : colors.surface,
                borderColor: active ? colors.primary : colors.border,
              },
            ]}>
            <Text
              style={[
                typography.caption,
                active ? styles.chipActiveText : styles.chipInactiveText,
                {
                  color: active ? colors.textOnPrimary : colors.textSecondary,
                },
              ]}>
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.topHeader, { borderBottomColor: colors.border }]}>
        <View style={styles.brandRow}>
          <Sparkles size={22} color={colors.primary} />
          <Text style={[typography.h2, styles.brandTitle, { color: colors.textPrimary }]}>
            Otaku Hub
          </Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('CreatePost')}
          style={[
            styles.composeBtn,
            shadows.soft,
            { backgroundColor: colors.primary },
          ]}>
          <PenSquare size={16} color={colors.textOnPrimary} />
          <Text
            style={[
              typography.caption,
              styles.composeLabel,
              { color: colors.textOnPrimary },
            ]}>
            Đăng bài
          </Text>
        </TouchableOpacity>
      </View>

      {renderCategoryBar()}

      {feedQuery.isLoading ? (
        <SkeletonCardList count={3} />
      ) : feedQuery.isError ? (
        <ErrorRetryView
          message={extractApiError(feedQuery.error)}
          onRetry={() => feedQuery.refetch()}
        />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          removeClippedSubviews
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={9}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={feedQuery.isRefetching && !feedQuery.isFetchingNextPage}
              onRefresh={() => feedQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          onEndReached={() => {
            if (feedQuery.hasNextPage && !feedQuery.isFetchingNextPage) {
              feedQuery.fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.4}
          renderItem={({ item }) => (
            <PostCard
              post={item}
              onPressPost={() =>
                navigation.navigate('PostDetail', { postId: item.id })
              }
              onPressAuthor={userId =>
                navigation.navigate('UserProfile', { userId })
              }
              onToggleLike={post => likeMutation.mutate(post.id)}
              onEdit={post =>
                navigation.navigate('CreatePost', {
                  editPost: {
                    id: post.id,
                    content: post.content,
                    category: post.category,
                    imageUrls: post.imageUrls,
                  },
                })
              }
              onDelete={postId => deleteMutation.mutate(postId)}
            />
          )}
          ListEmptyComponent={
            <EmptyState
              title="Chưa có bài viết trong mục này"
              subtitle="Hãy là người đầu tiên chia sẻ cảm nhận Anime, Manga hoặc cú roll Gacha của bạn!"
              actionLabel="Tạo bài viết đầu tiên"
              onAction={() => navigation.navigate('CreatePost')}
            />
          }
          ListFooterComponent={
            feedQuery.isFetchingNextPage ? (
              <ActivityIndicator
                size="small"
                color={colors.primary}
                style={styles.footerLoader}
              />
            ) : null
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandTitle: {
    marginLeft: spacing.sm,
  },
  composeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  composeLabel: {
    marginLeft: 6,
    fontWeight: '700',
  },
  chipScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipActiveText: { fontWeight: '700' },
  chipInactiveText: { fontWeight: '500' },
  listContent: {
    paddingBottom: spacing.xxxl,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
  },
});
