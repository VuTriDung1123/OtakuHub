import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import {
  InfiniteData,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ArrowLeft, ImagePlus, Send } from 'lucide-react-native';
import {
  Avatar,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
} from '../../../components';
import { ChatStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { chatApi, ChatMessage } from '../../../services/chatApi';
import { PaginatedResponse } from '../../../services/postApi';
import { socketService } from '../../../services/socketService';
import { uploadApi } from '../../../services/uploadApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { usePresenceStore } from '../../../store/usePresenceStore';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { formatShortTime } from '../../../utils/formatDate';
import { pickImagesFromGallery } from '../../../utils/imagePicker';

type Route = RouteProp<ChatStackParamList, 'ChatRoom'>;

export function ChatRoomScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const queryClient = useQueryClient();
  const currentUserId = useAuthStore(s => s.user?.id);
  const { conversationId, title, isGroup, peerUserId } = route.params;

  const isPeerOnline = usePresenceStore(s =>
    peerUserId ? Boolean(s.onlineMap[peerUserId]) : false,
  );

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);

  const queryKey = useMemo(
    () => ['chat-messages', conversationId] as const,
    [conversationId],
  );

  const messagesQuery = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) =>
      chatApi.listMessages(conversationId, pageParam, 25),
    initialPageParam: null as string | null,
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const messages = useMemo(
    () => messagesQuery.data?.pages.flatMap(p => p.items) ?? [],
    [messagesQuery.data],
  );

  useEffect(() => {
    socketService.joinConversation(conversationId);
    socketService.markRead(conversationId);
    chatApi.markRead(conversationId).catch(() => {});
    queryClient.invalidateQueries({ queryKey: ['chat-conversations'] });

    const unsubMsg = socketService.onReceiveMessage(incoming => {
      if (incoming.conversationId !== conversationId) {
        return;
      }

      queryClient.setQueryData<InfiniteData<PaginatedResponse<ChatMessage>>>(
        queryKey,
        old => {
          if (!old) {
            return {
              pageParams: [null],
              pages: [{ items: [incoming], nextCursor: null }],
            };
          }
          const exists = old.pages.some(page =>
            page.items.some(m => m.id === incoming.id),
          );
          if (exists) {
            return old;
          }
          const [firstPage, ...restPages] = old.pages;
          return {
            ...old,
            pages: [
              { ...firstPage, items: [incoming, ...firstPage.items] },
              ...restPages,
            ],
          };
        },
      );

      socketService.markRead(conversationId);
    });

    const unsubTyping = socketService.onUserTyping(evt => {
      if (evt.conversationId !== conversationId || evt.userId === currentUserId) {
        return;
      }
      setTypingUsers(prev => {
        const next = { ...prev };
        if (evt.isTyping) {
          next[evt.userId] = evt.username;
        } else {
          delete next[evt.userId];
        }
        return next;
      });
    });

    return () => {
      if (isTypingRef.current) {
        socketService.emitTyping(conversationId, false);
        isTypingRef.current = false;
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      socketService.leaveConversation(conversationId);
      unsubMsg();
      unsubTyping();
    };
  }, [conversationId, currentUserId, queryClient, queryKey]);

  function handleDraftChange(text: string) {
    setDraft(text);
    if (!isTypingRef.current && text.trim().length > 0) {
      isTypingRef.current = true;
      socketService.emitTyping(conversationId, true);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      if (isTypingRef.current) {
        isTypingRef.current = false;
        socketService.emitTyping(conversationId, false);
      }
    }, 1800);
  }

  async function handleSendText() {
    const trimmed = draft.trim();
    if (!trimmed || sending) {
      return;
    }

    setSending(true);
    setDraft('');
    if (isTypingRef.current) {
      isTypingRef.current = false;
      socketService.emitTyping(conversationId, false);
    }

    const res = await socketService.sendMessage({
      conversationId,
      content: trimmed,
    });
    setSending(false);

    if (!res.ok) {
      setDraft(trimmed);
      Alert.alert('Không thể gửi tin nhắn', res.error || 'Vui lòng thử lại.');
    }
  }

  async function handleSendImage() {
    try {
      const picked = await pickImagesFromGallery(1);
      if (!picked[0]) {
        return;
      }
      setUploadingImage(true);
      const uploaded = await uploadApi.uploadImage(picked[0], 'chat');
      const res = await socketService.sendMessage({
        conversationId,
        imageUrl: uploaded.url,
      });
      if (!res.ok) {
        Alert.alert('Không thể gửi ảnh', res.error || 'Vui lòng thử lại.');
      }
    } catch (err) {
      Alert.alert('Lỗi gửi ảnh', extractApiError(err));
    } finally {
      setUploadingImage(false);
    }
  }

  const typingNames = Object.values(typingUsers);

  function renderMessage({ item }: { item: ChatMessage }) {
    const isMine = item.senderId === currentUserId;
    return (
      <View
        style={[
          styles.msgRow,
          isMine ? styles.msgRowMine : styles.msgRowOther,
        ]}>
        {!isMine ? (
          <Avatar
            uri={item.sender.avatarUrl}
            name={item.sender.username}
            size={32}
          />
        ) : null}

        <View
          style={[
            styles.bubble,
            isMine
              ? { backgroundColor: colors.primary }
              : [
                  styles.otherBubbleBorder,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ],
          ]}>
          {isGroup && !isMine ? (
            <Text
              style={[
                typography.micro,
                styles.senderName,
                { color: colors.primary },
              ]}>
              {item.sender.username}
            </Text>
          ) : null}

          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.msgImage}
              resizeMode="cover"
            />
          ) : null}

          {item.content ? (
            <Text
              style={[
                typography.body,
                isMine ? styles.whiteText : { color: colors.textPrimary },
              ]}>
              {item.content}
            </Text>
          ) : null}

          <Text
            style={[
              typography.micro,
              styles.timeText,
              isMine ? styles.mineTimeText : { color: colors.textSecondary },
            ]}>
            {formatShortTime(item.createdAt)}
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
        <View style={styles.headerCenter}>
          <Text
            style={[typography.subtitle, { color: colors.textPrimary }]}
            numberOfLines={1}>
            {title}
          </Text>
          <Text
            style={[
              typography.micro,
              {
                color:
                  !isGroup && isPeerOnline
                    ? colors.success
                    : colors.textSecondary,
              },
            ]}>
            {isGroup
              ? 'Phòng chat nhóm'
              : isPeerOnline
                ? '● Đang hoạt động'
                : 'Ngoại tuyến'}
          </Text>
        </View>
        <View style={styles.spacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {messagesQuery.isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : messagesQuery.isError ? (
          <ErrorRetryView
            message={extractApiError(messagesQuery.error)}
            onRetry={() => messagesQuery.refetch()}
          />
        ) : (
          <FlatList
            inverted
            data={messages}
            keyExtractor={item => item.id}
            removeClippedSubviews
            renderItem={renderMessage}
            contentContainerStyle={styles.messagesContent}
            onEndReached={() => {
              if (
                messagesQuery.hasNextPage &&
                !messagesQuery.isFetchingNextPage
              ) {
                messagesQuery.fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.35}
            ListFooterComponent={
              messagesQuery.isFetchingNextPage ? (
                <ActivityIndicator
                  size="small"
                  color={colors.primary}
                  style={styles.historyLoader}
                />
              ) : null
            }
            ListEmptyComponent={
              <EmptyState
                title="Hãy gửi lời chào đầu tiên!"
                subtitle="Tin nhắn của bạn được lưu trữ an toàn và truyền theo thời gian thực."
              />
            }
          />
        )}

        {typingNames.length > 0 ? (
          <View style={styles.typingBar}>
            <Text style={[typography.micro, { color: colors.primary }]}>
              {typingNames.join(', ')} đang nhập...
            </Text>
          </View>
        ) : null}

        <View
          style={[
            styles.inputBar,
            { backgroundColor: colors.surface, borderTopColor: colors.border },
          ]}>
          <TouchableOpacity
            disabled={uploadingImage}
            onPress={handleSendImage}
            style={[
              styles.iconBtn,
              { backgroundColor: colors.primarySoft },
            ]}>
            {uploadingImage ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <ImagePlus size={18} color={colors.primary} />
            )}
          </TouchableOpacity>

          <TextInput
            placeholder="Nhập tin nhắn..."
            placeholderTextColor={colors.textSecondary}
            value={draft}
            onChangeText={handleDraftChange}
            maxLength={2000}
            style={[
              typography.body,
              styles.textInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />

          <TouchableOpacity
            disabled={!draft.trim() || sending}
            onPress={handleSendText}
            style={[
              styles.iconBtn,
              {
                backgroundColor: draft.trim() ? colors.primary : colors.border,
              },
            ]}>
            <Send size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    gap: spacing.sm,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  spacer: { width: 22 },
  messagesContent: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  historyLoader: {
    paddingVertical: spacing.md,
  },
  msgRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.xs + 2,
    marginVertical: 2,
  },
  msgRowMine: {
    justifyContent: 'flex-end',
  },
  msgRowOther: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '76%',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: 4,
  },
  otherBubbleBorder: {
    borderWidth: 1,
  },
  senderName: {
    fontWeight: '700',
  },
  msgImage: {
    width: 210,
    height: 160,
    borderRadius: radius.sm,
  },
  whiteText: {
    color: '#FFFFFF',
  },
  timeText: {
    textAlign: 'right',
    fontSize: 10,
  },
  mineTimeText: {
    color: 'rgba(255,255,255,0.8)',
  },
  typingBar: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 4,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm + 2,
    borderTopWidth: 1,
    gap: spacing.sm,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    maxHeight: 96,
  },
});
