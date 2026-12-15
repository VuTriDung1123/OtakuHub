import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageCirclePlus, Search, Users } from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Card,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { ChatStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { chatApi, ConversationSummary } from '../../../services/chatApi';
import { socketService } from '../../../services/socketService';
import { PublicUserSummary, userApi } from '../../../services/userApi';
import { usePresenceStore } from '../../../store/usePresenceStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { formatRelativeTime } from '../../../utils/formatDate';

type Nav = NativeStackNavigationProp<ChatStackParamList, 'ChatList'>;

export function ChatListScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const queryClient = useQueryClient();
  const onlineMap = usePresenceStore(s => s.onlineMap);
  const bulkSeedStatuses = usePresenceStore(s => s.bulkSeedStatuses);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const conversationsQuery = useQuery({
    queryKey: ['chat-conversations'],
    queryFn: async () => {
      const list = await chatApi.listConversations();
      bulkSeedStatuses(
        list
          .filter(c => Boolean(c.peerUserId))
          .map(c => ({ userId: c.peerUserId!, isOnline: c.isOnline })),
      );
      return list;
    },
  });

  const userSearchQuery = useQuery({
    queryKey: ['chat-user-search', debouncedQuery],
    queryFn: () => userApi.searchUsers(debouncedQuery),
    enabled: debouncedQuery.length >= 2,
  });

  useEffect(() => {
    const unsub = socketService.onConversationUpdated(() => {
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
    });
    return unsub;
  }, [queryClient]);

  async function startDirectChat(user: PublicUserSummary) {
    try {
      const conv = await chatApi.createDirectConversation(user.id);
      setSearchInput('');
      setDebouncedQuery('');
      queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });
      navigation.navigate('ChatRoom', {
        conversationId: conv.id,
        title: user.username,
        isGroup: false,
        peerUserId: user.id,
      });
    } catch (err) {
      Alert.alert('Không thể tạo hội thoại', extractApiError(err));
    }
  }

  function renderConversation({ item }: { item: ConversationSummary }) {
    const isPeerOnline = item.peerUserId
      ? onlineMap[item.peerUserId] ?? item.isOnline
      : false;

    const preview = item.lastMessage
      ? item.lastMessage.content || '📷 Đã gửi một hình ảnh'
      : 'Bắt đầu cuộc trò chuyện ngay!';

    return (
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={() =>
          navigation.navigate('ChatRoom', {
            conversationId: item.id,
            title: item.name,
            isGroup: item.isGroup,
            peerUserId: item.peerUserId ?? undefined,
          })
        }>
        <Card style={styles.convCard}>
          <Avatar
            uri={item.avatarUrl}
            name={item.name}
            size={50}
            isOnline={!item.isGroup && isPeerOnline}
          />
          <View style={styles.convBody}>
            <View style={styles.convTop}>
              <View style={styles.nameWrap}>
                <Text
                  style={[typography.subtitle, { color: colors.textPrimary }]}
                  numberOfLines={1}>
                  {item.name}
                </Text>
                {item.isGroup ? <Badge label="Nhóm" /> : null}
              </View>
              <Text style={[typography.micro, { color: colors.textSecondary }]}>
                {formatRelativeTime(item.lastMessageAt)}
              </Text>
            </View>

            <View style={styles.convBottom}>
              <Text
                style={[
                  typography.body,
                  styles.preview,
                  {
                    color:
                      item.unreadCount > 0
                        ? colors.textPrimary
                        : colors.textSecondary,
                  },
                ]}
                numberOfLines={1}>
                {preview}
              </Text>
              {item.unreadCount > 0 ? (
                <View
                  style={[
                    styles.unreadPill,
                    { backgroundColor: colors.primary },
                  ]}>
                  <Text style={[typography.micro, styles.unreadText]}>
                    {item.unreadCount > 99 ? '99+' : item.unreadCount}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  }

  const isSearchingUsers = debouncedQuery.length >= 2;

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[typography.h2, { color: colors.textPrimary }]}>
          Trò chuyện
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CreateGroup')}
          style={[
            styles.groupBtn,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryLight,
            },
          ]}>
          <Users size={16} color={colors.primary} />
          <Text
            style={[
              typography.caption,
              styles.groupBtnLabel,
              { color: colors.primary },
            ]}>
            Tạo nhóm
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Search size={16} color={colors.textSecondary} />
        <TextInput
          placeholder="Tìm bạn theo username để chat 1-1..."
          placeholderTextColor={colors.textSecondary}
          value={searchInput}
          onChangeText={setSearchInput}
          autoCapitalize="none"
          style={[
            typography.body,
            styles.searchInput,
            { color: colors.textPrimary },
          ]}
        />
      </View>

      {isSearchingUsers ? (
        <FlatList
          data={userSearchQuery.data ?? []}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.82}
              onPress={() => startDirectChat(item)}>
              <Card style={styles.convCard}>
                <Avatar uri={item.avatarUrl} name={item.username} size={44} />
                <View style={styles.convBody}>
                  <Text
                    style={[typography.subtitle, { color: colors.textPrimary }]}>
                    {item.username}
                  </Text>
                  <Text
                    style={[typography.caption, { color: colors.textSecondary }]}
                    numberOfLines={1}>
                    {item.bio || 'Chạm để bắt đầu trò chuyện 1-1'}
                  </Text>
                </View>
                <MessageCirclePlus size={20} color={colors.primary} />
              </Card>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <EmptyState
              title="Không tìm thấy người dùng"
              subtitle={`Không có tài khoản khớp với "${debouncedQuery}".`}
            />
          }
        />
      ) : conversationsQuery.isLoading ? (
        <SkeletonCardList count={3} />
      ) : conversationsQuery.isError ? (
        <ErrorRetryView
          message={extractApiError(conversationsQuery.error)}
          onRetry={() => conversationsQuery.refetch()}
        />
      ) : (
        <FlatList
          data={conversationsQuery.data ?? []}
          keyExtractor={item => item.id}
          renderItem={renderConversation}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={conversationsQuery.isRefetching}
              onRefresh={() => conversationsQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Chưa có cuộc trò chuyện nào"
              subtitle="Tìm username ở ô phía trên để chat 1-1 hoặc tạo nhóm bàn chiến thuật Gacha!"
              actionLabel="Tạo phòng chat nhóm"
              onAction={() => navigation.navigate('CreateGroup')}
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  groupBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  groupBtnLabel: {
    marginLeft: 6,
    fontWeight: '700',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    height: 44,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    marginLeft: spacing.sm,
    paddingVertical: 0,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.sm + 2,
    paddingBottom: spacing.xxxl,
  },
  convCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  convBody: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 4,
  },
  convTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  nameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  convBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  preview: {
    flex: 1,
  },
  unreadPill: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    color: '#FFFFFF',
  },
});
