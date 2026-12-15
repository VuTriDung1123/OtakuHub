import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Camera, Plus, X } from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Card,
  SakuraButton,
  SakuraInput,
  ScreenContainer,
} from '../../../components';
import { extractApiError } from '../../../services/axiosClient';
import { uploadApi } from '../../../services/uploadApi';
import { userApi } from '../../../services/userApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { pickImagesFromGallery } from '../../../utils/imagePicker';

const SUGGESTED_TAGS = [
  'Honkai: Star Rail',
  'Arknights: Endfield',
  'Uma Musume',
  'Anime',
  'Manga',
  'Light Novel',
  'Fanart',
];

export function EditProfileScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const setUser = useAuthStore(s => s.setUser);

  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(
    user?.avatarUrl || null,
  );
  const [coverUrl, setCoverUrl] = useState<string | null>(
    user?.coverUrl || null,
  );
  const [interests, setInterests] = useState<string[]>(user?.interests || []);
  const [tagDraft, setTagDraft] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function handlePickPhoto(target: 'avatar' | 'cover') {
    try {
      const picked = await pickImagesFromGallery(1);
      if (!picked[0]) {
        return;
      }
      setUploading(true);
      const uploaded = await uploadApi.uploadImage(
        picked[0],
        target === 'avatar' ? 'avatars' : 'covers',
      );
      if (target === 'avatar') {
        setAvatarUrl(uploaded.url);
      } else {
        setCoverUrl(uploaded.url);
      }
    } catch (err) {
      Alert.alert('Lỗi tải ảnh', extractApiError(err));
    } finally {
      setUploading(false);
    }
  }

  function addInterest(rawTag: string) {
    const cleaned = rawTag.trim();
    if (!cleaned || interests.includes(cleaned) || interests.length >= 12) {
      return;
    }
    setInterests(prev => [...prev, cleaned]);
    setTagDraft('');
  }

  function removeInterest(tag: string) {
    setInterests(prev => prev.filter(item => item !== tag));
  }

  async function handleSave() {
    setSaving(true);
    try {
      const updated = await userApi.updateMe({
        username: username.trim(),
        bio: bio.trim() || null,
        avatarUrl,
        coverUrl,
        interests,
      });
      setUser(updated);
      queryClient.invalidateQueries({ queryKey: ['user-profile', updated.id] });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Không thể cập nhật hồ sơ', extractApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          Chỉnh sửa hồ sơ
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handlePickPhoto('cover')}
          style={[
            styles.coverBox,
            { backgroundColor: colors.primaryLight, borderColor: colors.border },
          ]}>
          {coverUrl ? (
            <Image source={{ uri: coverUrl }} style={styles.coverImage} />
          ) : null}
          <View
            style={[styles.cameraChip, { backgroundColor: colors.overlay }]}>
            <Camera size={16} color="#FFFFFF" />
            <Text style={[typography.caption, styles.cameraChipText]}>
              Đổi ảnh bìa
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.avatarPickerRow}>
          <TouchableOpacity
            onPress={() => handlePickPhoto('avatar')}
            style={styles.avatarTouch}>
            <Avatar uri={avatarUrl} name={username || 'O'} size={82} />
            <View
              style={[
                styles.avatarCameraBadge,
                { backgroundColor: colors.primary, borderColor: colors.surface },
              ]}>
              <Camera size={14} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            {uploading ? 'Đang tải ảnh lên...' : 'Chạm vào ảnh để thay đổi'}
          </Text>
        </View>

        <Card>
          <SakuraInput
            label="Tên hiển thị"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <SakuraInput
            label="Tiểu sử (tối đa 300 ký tự)"
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={3}
            style={styles.bioInput}
          />

          <Text
            style={[
              typography.caption,
              styles.sectionLabel,
              { color: colors.textPrimary },
            ]}>
            Sở thích (Game / Anime yêu thích)
          </Text>

          <View style={styles.tagsWrap}>
            {interests.map(tag => (
              <TouchableOpacity
                key={tag}
                onPress={() => removeInterest(tag)}
                style={[
                  styles.tagChip,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryLight,
                  },
                ]}>
                <Text style={[typography.micro, { color: colors.primary }]}>
                  #{tag}
                </Text>
                <X size={12} color={colors.primary} style={styles.tagX} />
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.addTagRow}>
            <View style={styles.addTagInput}>
              <SakuraInput
                placeholder="Thêm tag sở thích..."
                value={tagDraft}
                onChangeText={setTagDraft}
                containerStyle={styles.noMargin}
              />
            </View>
            <SakuraButton
              title="Thêm"
              size="sm"
              variant="secondary"
              icon={<Plus size={14} color={colors.primary} />}
              onPress={() => addInterest(tagDraft)}
              style={styles.addTagBtn}
            />
          </View>

          <View style={styles.suggestedWrap}>
            {SUGGESTED_TAGS.filter(t => !interests.includes(t)).map(tag => (
              <TouchableOpacity key={tag} onPress={() => addInterest(tag)}>
                <Badge label={`+ ${tag}`} />
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <SakuraButton
          title="Lưu thay đổi"
          onPress={handleSave}
          loading={saving || uploading}
          size="lg"
          style={styles.saveBtn}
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
  coverBox: {
    height: 130,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  cameraChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  cameraChipText: {
    color: '#FFFFFF',
    marginLeft: 6,
  },
  avatarPickerRow: {
    alignItems: 'center',
    marginTop: -40,
    marginBottom: spacing.lg,
    gap: spacing.xs,
  },
  avatarTouch: {
    position: 'relative',
  },
  avatarCameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bioInput: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  sectionLabel: {
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  tagX: {
    marginLeft: 4,
  },
  addTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  addTagInput: {
    flex: 1,
  },
  noMargin: {
    marginBottom: 0,
  },
  addTagBtn: {
    height: 48,
  },
  suggestedWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  saveBtn: {
    marginTop: spacing.xl,
  },
});
