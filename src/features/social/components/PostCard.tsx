import React from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Edit2,
  Heart,
  MessageCircle,
  Trash2,
} from 'lucide-react-native';
import { Avatar, Badge, Card } from '../../../components';
import { PostItem } from '../../../services/postApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { POST_CATEGORY_MAP } from '../../../utils/constants';
import { formatRelativeTime } from '../../../utils/formatDate';

interface PostCardProps {
  post: PostItem;
  onPressPost?: () => void;
  onPressAuthor?: (userId: string) => void;
  onToggleLike: (post: PostItem) => void;
  onEdit?: (post: PostItem) => void;
  onDelete?: (postId: string) => void;
  truncate?: boolean;
}

export function PostCard({
  post,
  onPressPost,
  onPressAuthor,
  onToggleLike,
  onEdit,
  onDelete,
  truncate = true,
}: PostCardProps) {
  const { colors } = useAppTheme();
  const currentUserId = useAuthStore(s => s.user?.id);
  const isOwner = currentUserId === post.authorId;
  const cat = POST_CATEGORY_MAP[post.category] || POST_CATEGORY_MAP.GENERAL;

  function confirmDelete() {
    Alert.alert('Xóa bài viết', 'Bạn có chắc muốn xóa bài viết này?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => onDelete?.(post.id),
      },
    ]);
  }

  return (
    <Card style={styles.card}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => onPressAuthor?.(post.author.id)}
          style={styles.authorRow}>
          <Avatar
            uri={post.author.avatarUrl}
            name={post.author.username}
            size={42}
          />
          <View style={styles.authorMeta}>
            <Text
              style={[typography.subtitle, { color: colors.textPrimary }]}
              numberOfLines={1}>
              {post.author.username}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {formatRelativeTime(post.createdAt)}
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.headerRight}>
          <Badge label={cat.label} color={cat.color} />
          {isOwner && (onEdit || onDelete) ? (
            <View style={styles.ownerActions}>
              {onEdit ? (
                <TouchableOpacity
                  onPress={() => onEdit(post)}
                  style={styles.smallAction}>
                  <Edit2 size={15} color={colors.textSecondary} />
                </TouchableOpacity>
              ) : null}
              {onDelete ? (
                <TouchableOpacity
                  onPress={confirmDelete}
                  style={styles.smallAction}>
                  <Trash2 size={15} color={colors.error} />
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        activeOpacity={onPressPost ? 0.85 : 1}
        disabled={!onPressPost}
        onPress={onPressPost}>
        <Text
          style={[
            typography.body,
            styles.content,
            { color: colors.textPrimary },
          ]}
          numberOfLines={truncate ? 6 : undefined}>
          {post.content}
        </Text>

        {post.imageUrls.length === 1 ? (
          <Image
            source={{ uri: post.imageUrls[0] }}
            style={styles.singleImage}
            resizeMode="cover"
          />
        ) : post.imageUrls.length > 1 ? (
          <View style={styles.grid}>
            {post.imageUrls.slice(0, 4).map((uri, idx) => (
              <Image
                key={`${uri}-${idx}`}
                source={{ uri }}
                style={styles.gridImage}
                resizeMode="cover"
              />
            ))}
          </View>
        ) : null}
      </TouchableOpacity>

      <View
        style={[styles.footerRow, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => onToggleLike(post)}
          style={[
            styles.actionPill,
            post.isLiked && { backgroundColor: colors.primarySoft },
          ]}>
          <Heart
            size={18}
            color={post.isLiked ? colors.primary : colors.textSecondary}
            fill={post.isLiked ? colors.primary : 'transparent'}
          />
          <Text
            style={[
              typography.caption,
              styles.actionCount,
              { color: post.isLiked ? colors.primary : colors.textSecondary },
            ]}>
            {post.likesCount} Thích
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onPressPost}
          style={styles.actionPill}>
          <MessageCircle size={18} color={colors.textSecondary} />
          <Text
            style={[
              typography.caption,
              styles.actionCount,
              { color: colors.textSecondary },
            ]}>
            {post.commentsCount} Bình luận
          </Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  authorMeta: {
    marginLeft: spacing.sm + 2,
    flex: 1,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  ownerActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  smallAction: {
    padding: 4,
  },
  content: {
    marginTop: spacing.md,
  },
  singleImage: {
    width: '100%',
    height: 220,
    borderRadius: radius.md,
    marginTop: spacing.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.md,
  },
  gridImage: {
    width: '48.5%',
    height: 132,
    borderRadius: radius.sm,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.md,
    paddingTop: spacing.sm + 2,
    borderTopWidth: 1,
  },
  actionPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  actionCount: {
    marginLeft: 6,
    fontWeight: '600',
  },
});
