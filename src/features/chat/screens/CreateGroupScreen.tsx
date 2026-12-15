import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Camera, Check, Search, X } from 'lucide-react-native';
import {
  Avatar,
  Card,
  SakuraButton,
  SakuraInput,
  ScreenContainer,
} from '../../../components';
import { ChatStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { chatApi } from '../../../services/chatApi';
import { uploadApi } from '../../../services/uploadApi';
import { PublicUserSummary, userApi } from '../../../services/userApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { pickImagesFromGallery } from '../../../utils/imagePicker';

type Nav = NativeStackNavigationProp<ChatStackParamList, 'CreateGroup'>;

export function CreateGroupScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();

  const [groupName, setGroupName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<PublicUserSummary[]>([]);
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput.trim()), 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const searchQuery = useQuery({
    queryKey: ['group-member-search', debouncedQuery],
    queryFn: () => userApi.searchUsers(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  });

  async function handlePickAvatar() {
    try {
      const picked = await pickImagesFromGallery(1);
      if (!picked[0]) {
        return;
      }
      setUploading(true);
      const uploaded = await uploadApi.uploadImage(picked[0], 'groups');
      setAvatarUrl(uploaded.url);
    } catch (err) {
      Alert.alert('Lỗi tải ảnh nhóm', extractApiError(err));
    } finally {
      setUploading(false);
    }
  }

  function toggleMember(user: PublicUserSummary) {
    setSelectedUsers(prev => {
      const exists = prev.some(u => u.id === user.id);
      if (exists) {
        return prev.filter(u => u.id !== user.id);
      }
      return [...prev, user];
    });
  }

  async function handleCreate() {
    const trimmedName = groupName.trim();
    if (trimmedName.length < 2) {
      Alert.alert('Tên nhóm quá ngắn', 'Vui lòng nhập tên nhóm từ 2 ký tự.');
      return;
    }
    if (selectedUsers.length === 0) {
      Alert.alert('Chưa chọn thành viên', 'Thêm ít nhất 1 thành viên vào nhóm.');
      return;
    }

    setCreating(true);
    try {
      const conv = await chatApi.createGroupConversation({
        name: trimmedName,
        avatarUrl,
        memberIds: selectedUsers.map(u => u.id),
      });
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
      navigation.replace('ChatRoom', {
        conversationId: conv.id,
        title: conv.name,
        isGroup: true,
      });
    } catch (err) {
      Alert.alert('Không thể tạo nhóm', extractApiError(err));
    } finally {
      setCreating(false);
    }
  }

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          Tạo phòng chat nhóm
        </Text>
        <View style={styles.spacer} />
      </View>

      <View style={styles.body}>
        <View style={styles.avatarSection}>
          <TouchableOpacity
            onPress={handlePickAvatar}
            style={styles.avatarTouch}>
            <Avatar uri={avatarUrl} name={groupName || 'GR'} size={68} />
            <View
              style={[
                styles.cameraBadge,
                { backgroundColor: colors.primary, borderColor: colors.surface },
              ]}>
              <Camera size={12} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
          <View style={styles.nameInputWrap}>
            <SakuraInput
              label="Tên phòng chat nhóm"
              placeholder="Hội bàn Endfield & HSR..."
              value={groupName}
              onChangeText={setGroupName}
              containerStyle={styles.noMargin}
            />
          </View>
        </View>

        {selectedUsers.length > 0 ? (
          <View style={styles.selectedWrap}>
            {selectedUsers.map(u => (
              <TouchableOpacity
                key={u.id}
                onPress={() => toggleMember(u)}
                style={[
                  styles.memberChip,
                  {
                    backgroundColor: colors.primarySoft,
                    borderColor: colors.primaryLight,
                  },
                ]}>
                <Text style={[typography.micro, { color: colors.primary }]}>
                  {u.username}
                </Text>
                <X size={12} color={colors.primary} style={styles.chipX} />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <SakuraInput
          label="Tìm và thêm thành viên"
          placeholder="Nhập username (tối thiểu 2 ký tự)..."
          autoCapitalize="none"
          value={searchInput}
          onChangeText={setSearchInput}
          leftIcon={<Search size={16} color={colors.textSecondary} />}
        />

        <FlatList
          data={searchQuery.data ?? []}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.userList}
          renderItem={({ item }) => {
            const picked = selectedUsers.some(u => u.id === item.id);
            return (
              <TouchableOpacity onPress={() => toggleMember(item)}>
                <Card style={styles.userRow}>
                  <Avatar uri={item.avatarUrl} name={item.username} size={40} />
                  <Text
                    style={[
                      typography.subtitle,
                      styles.userName,
                      { color: colors.textPrimary },
                    ]}>
                    {item.username}
                  </Text>
                  <View
                    style={[
                      styles.checkCircle,
                      picked
                        ? {
                            backgroundColor: colors.primary,
                            borderColor: colors.primary,
                          }
                        : [
                            styles.checkCircleEmpty,
                            { borderColor: colors.border },
                          ],
                    ]}>
                    {picked ? <Check size={14} color="#FFFFFF" /> : null}
                  </View>
                </Card>
              </TouchableOpacity>
            );
          }}
        />

        <SakuraButton
          title={`Tạo nhóm (${selectedUsers.length} thành viên)`}
          onPress={handleCreate}
          loading={creating || uploading}
          size="lg"
        />
      </View>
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
  body: {
    flex: 1,
    padding: spacing.lg,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  avatarTouch: {
    position: 'relative',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameInputWrap: {
    flex: 1,
  },
  noMargin: {
    marginBottom: 0,
  },
  selectedWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  memberChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  chipX: {
    marginLeft: 4,
  },
  userList: {
    gap: spacing.sm,
    paddingBottom: spacing.md,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  userName: {
    flex: 1,
    marginLeft: spacing.md,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleEmpty: {
    backgroundColor: 'transparent',
  },
});
