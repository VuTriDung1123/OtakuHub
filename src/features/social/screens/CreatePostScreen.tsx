import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ImagePlus, X } from 'lucide-react-native';
import { Card, SakuraButton, ScreenContainer } from '../../../components';
import { FeedStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { postApi } from '../../../services/postApi';
import { uploadApi } from '../../../services/uploadApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { POST_CATEGORIES, PostCategory } from '../../../utils/constants';
import { pickImagesFromGallery } from '../../../utils/imagePicker';

type Route = RouteProp<FeedStackParamList, 'CreatePost'>;

const COMPOSER_CATEGORIES = POST_CATEGORIES.filter(c => c.key !== 'ALL') as {
  key: PostCategory;
  label: string;
  color: string;
}[];

export function CreatePostScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const queryClient = useQueryClient();

  const editPost = route.params?.editPost;
  const isEditing = Boolean(editPost);

  const [content, setContent] = useState(editPost?.content || '');
  const [category, setCategory] = useState<PostCategory>(
    editPost?.category || 'ANIME_REVIEW',
  );
  const [imageUrls, setImageUrls] = useState<string[]>(
    editPost?.imageUrls || [],
  );
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleAddImages() {
    const remaining = 4 - imageUrls.length;
    if (remaining <= 0) {
      Alert.alert('Giới hạn ảnh', 'Mỗi bài viết đính kèm tối đa 4 hình ảnh.');
      return;
    }

    try {
      const picked = await pickImagesFromGallery(remaining);
      if (picked.length === 0) {
        return;
      }

      setUploading(true);
      const uploadedUrls: string[] = [];
      for (const file of picked) {
        const res = await uploadApi.uploadImage(file, 'posts');
        uploadedUrls.push(res.url);
      }
      setImageUrls(prev => [...prev, ...uploadedUrls].slice(0, 4));
    } catch (err) {
      Alert.alert('Không thể tải ảnh', extractApiError(err));
    } finally {
      setUploading(false);
    }
  }

  function removeImage(index: number) {
    setImageUrls(prev => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit() {
    const trimmed = content.trim();
    if (!trimmed) {
      Alert.alert('Thiếu nội dung', 'Vui lòng nhập nội dung bài viết.');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && editPost) {
        await postApi.updatePost(editPost.id, {
          content: trimmed,
          category,
          imageUrls,
        });
        queryClient.invalidateQueries({ queryKey: ['post-detail', editPost.id] });
      } else {
        await postApi.createPost({
          content: trimmed,
          category,
          imageUrls,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['posts-feed'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Không thể lưu bài viết', extractApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          {isEditing ? 'Chỉnh sửa bài viết' : 'Tạo bài viết mới'}
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled">
        <Text style={[typography.caption, styles.label, { color: colors.textPrimary }]}>
          Chọn chủ đề
        </Text>
        <View style={styles.categoriesWrap}>
          {COMPOSER_CATEGORIES.map(cat => {
            const active = category === cat.key;
            return (
              <TouchableOpacity
                key={cat.key}
                onPress={() => setCategory(cat.key)}
                style={[
                  styles.catChip,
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
        </View>

        <Card style={styles.editorCard}>
          <TextInput
            multiline
            placeholder="Bạn đang xem bộ Anime nào, hay vừa nổ vàng Gacha? Chia sẻ ngay nhé..."
            placeholderTextColor={colors.textSecondary}
            value={content}
            onChangeText={setContent}
            maxLength={3000}
            style={[
              typography.body,
              styles.textArea,
              { color: colors.textPrimary },
            ]}
          />
          <Text
            style={[
              typography.micro,
              styles.counter,
              { color: colors.textSecondary },
            ]}>
            {content.length} / 3000
          </Text>
        </Card>

        <View style={styles.imageSectionHeader}>
          <Text style={[typography.caption, { color: colors.textPrimary }]}>
            Hình ảnh đính kèm ({imageUrls.length}/4)
          </Text>
          <TouchableOpacity
            disabled={uploading || imageUrls.length >= 4}
            onPress={handleAddImages}
            style={[
              styles.addPhotoBtn,
              {
                backgroundColor: colors.primarySoft,
                borderColor: colors.primaryLight,
              },
            ]}>
            <ImagePlus size={16} color={colors.primary} />
            <Text
              style={[
                typography.caption,
                styles.addPhotoLabel,
                { color: colors.primary },
              ]}>
              {uploading ? 'Đang tải...' : 'Thêm ảnh'}
            </Text>
          </TouchableOpacity>
        </View>

        {imageUrls.length > 0 ? (
          <View style={styles.previewGrid}>
            {imageUrls.map((uri, idx) => (
              <View key={`${uri}-${idx}`} style={styles.previewItem}>
                <Image source={{ uri }} style={styles.previewImage} />
                <TouchableOpacity
                  onPress={() => removeImage(idx)}
                  style={[
                    styles.removeBadge,
                    { backgroundColor: colors.error },
                  ]}>
                  <X size={12} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}

        <SakuraButton
          title={isEditing ? 'Lưu thay đổi' : 'Đăng bài viết'}
          onPress={handleSubmit}
          loading={submitting || uploading}
          size="lg"
          style={styles.submitBtn}
        />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  spacer: { width: 22 },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  label: {
    fontWeight: '700',
    marginBottom: spacing.sm,
  },
  categoriesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipActiveText: { fontWeight: '700' },
  chipInactiveText: { fontWeight: '500' },
  editorCard: {
    marginBottom: spacing.lg,
  },
  textArea: {
    minHeight: 150,
    textAlignVertical: 'top',
  },
  counter: {
    textAlign: 'right',
    marginTop: spacing.xs,
  },
  imageSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addPhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  addPhotoLabel: {
    marginLeft: 6,
    fontWeight: '600',
  },
  previewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  previewItem: {
    width: '48%',
    height: 130,
    position: 'relative',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: radius.md,
  },
  removeBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
});
