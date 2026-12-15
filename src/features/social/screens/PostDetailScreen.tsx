import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Send, Trash2 } from 'lucide-react-native';
import {
  Avatar,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { FeedStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { CommentItem, postApi } from '../../../services/postApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { formatRelativeTime } from '../../../utils/formatDate';
import { PostCard } from '../components/PostCard';

type Route = RouteProp<FeedStackParamList, 'PostDetail'>;
type Nav = NativeStackNavigationProp<FeedStackParamList, 'PostDetail'>;

export function PostDetailScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore(s => s.user?.id);
  const { postId } = route.params;

  const [commentText, setCommentText] = useState('');

  const postQuery = useQuery({
    queryKey: ['post-detail', postId],
    queryFn: () => postApi.getPost(postId),
  });

  const commentsQuery = useQuery({
    queryKey: ['post-comments', postId],
    queryFn: () => postApi.listComments(postId),
  });

  const likeMutation = useMutation({
    mutationFn: () => postApi.toggleLike(postId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ['post-detail', postId] });
      const prev = queryClient.getQueryData(['post-detail', postId]);
      queryClient.setQueryData(['post-detail', postId], (old: any) =>
        old
          ? {
              ...old,
              isLiked: !old.isLiked,
              likesCount: Math.max(0, old.likesCount + (old.isLiked ? -1 : 1)),
            }
          : old,
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['post-detail', postId], ctx.prev);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['post-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
    },
  });

  const createCommentMutation = useMutation({
    mutationFn: (text: string) => postApi.createComment(postId, text),
    onSuccess: () => {
      setCommentText('');
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
    },
    onError: err => {
      Alert.alert('Không thể gửi bình luận', extractApiError(err));
    },
  });

  const deleteCommentMutation = useMutation({
    mutationFn: (commentId: string) => postApi.deleteComment(commentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['post-comments', postId] });
      queryClient.invalidateQueries({ queryKey: ['post-detail', postId] });
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
    },
    onError: err => {
      Alert.alert('Không thể xóa bình luận', extractApiError(err));
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () => postApi.deletePost(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      navigation.goBack();
    },
    onError: err => {
      Alert.alert('Không thể xóa bài viết', extractApiError(err));
    },
  });

  function handleSendComment() {
    const trimmed = commentText.trim();
    if (!trimmed || createCommentMutation.isPending) {
      return;
    }
    createCommentMutation.mutate(trimmed);
  }

  function renderComment({ item }: { item: CommentItem }) {
    const isOwn = item.authorId === currentUserId;
    return (
      <View
        style={[
          styles.commentRow,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Avatar
          uri={item.author.avatarUrl}
          name={item.author.username}
          size={36}
        />
        <View style={styles.commentBody}>
          <View style={styles.commentHeader}>
            <Text style={[typography.bodyBold, { color: colors.textPrimary }]}>
              {item.author.username}
            </Text>
            <View style={styles.commentMetaRight}>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {formatRelativeTime(item.createdAt)}
              </Text>
              {isOwn ? (
                <TouchableOpacity
                  onPress={() => deleteCommentMutation.mutate(item.id)}
                  style={styles.commentDelBtn}>
                  <Trash2 size={14} color={colors.error} />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
          <Text style={[typography.body, { color: colors.textPrimary }]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          Chi tiết bài viết
        </Text>
        <View style={styles.spacer} />
      </View>

      {postQuery.isLoading ? (
        <SkeletonCardList count={2} />
      ) : postQuery.isError || !postQuery.data ? (
        <ErrorRetryView
          message={extractApiError(postQuery.error)}
          onRetry={() => postQuery.refetch()}
        />
      ) : (
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <FlatList
            data={commentsQuery.data?.items ?? []}
            keyExtractor={item => item.id}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={
              <View style={styles.postWrapper}>
                <PostCard
                  post={postQuery.data}
                  truncate={false}
                  onToggleLike={() => likeMutation.mutate()}
                  onDelete={() => deletePostMutation.mutate()}
                />
                <Text
                  style={[
                    typography.subtitle,
                    styles.commentsTitle,
                    { color: colors.textPrimary },
                  ]}>
                  Bình luận ({postQuery.data.commentsCount})
                </Text>
              </View>
            }
            renderItem={renderComment}
            ListEmptyComponent={
              <EmptyState
                title="Chưa có bình luận nào"
                subtitle="Hãy mở đầu cuộc thảo luận ngay phía dưới!"
              />
            }
          />

          <View
            style={[
              styles.composerBar,
              {
                backgroundColor: colors.surface,
                borderTopColor: colors.border,
              },
            ]}>
            <TextInput
              placeholder="Viết bình luận dễ thương..."
              placeholderTextColor={colors.textSecondary}
              value={commentText}
              onChangeText={setCommentText}
              maxLength={1000}
              style={[
                typography.body,
                styles.commentInput,
                {
                  backgroundColor: colors.background,
                  color: colors.textPrimary,
                  borderColor: colors.border,
                },
              ]}
            />
            <TouchableOpacity
              disabled={!commentText.trim() || createCommentMutation.isPending}
              onPress={handleSendComment}
              style={[
                styles.sendBtn,
                {
                  backgroundColor: commentText.trim()
                    ? colors.primary
                    : colors.border,
                },
              ]}>
              <Send size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  spacer: { width: 22 },
  listContent: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xxl,
  },
  postWrapper: {
    marginBottom: spacing.sm,
  },
  commentsTitle: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  commentRow: {
    flexDirection: 'row',
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  commentBody: {
    flex: 1,
    marginLeft: spacing.sm + 2,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentMetaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  commentDelBtn: {
    padding: 2,
  },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderTopWidth: 1,
    gap: spacing.sm,
  },
  commentInput: {
    flex: 1,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    maxHeight: 96,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
