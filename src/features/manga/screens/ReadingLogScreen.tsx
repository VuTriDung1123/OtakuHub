import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, BookOpen, Plus, Star } from 'lucide-react-native';
import {
  Badge,
  Card,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { extractApiError } from '../../../services/axiosClient';
import { TrackerEntry, trackerApi } from '../../../services/trackerApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import {
  MEDIA_TYPE_LABELS,
  MediaType,
  TRACKER_STATUS_OPTIONS,
  TrackerStatus,
} from '../../../utils/constants';
import {
  TrackerModalTarget,
  UpdateProgressModal,
} from '../components/UpdateProgressModal';

const TYPE_FILTERS: { key: 'ALL' | MediaType; label: string }[] = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'ANIME', label: 'Anime' },
  { key: 'MANGA', label: 'Manga' },
  { key: 'LIGHT_NOVEL', label: 'Light Novel' },
];

export function ReadingLogScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const queryClient = useQueryClient();

  const [selectedStatus, setSelectedStatus] = useState<'ALL' | TrackerStatus>(
    'ALL',
  );
  const [selectedType, setSelectedType] = useState<'ALL' | MediaType>('ALL');
  const [modalTarget, setModalTarget] = useState<TrackerModalTarget | null>(
    null,
  );

  const trackerQuery = useQuery({
    queryKey: ['my-tracker'],
    queryFn: () => trackerApi.list(),
  });

  const filteredItems = useMemo(() => {
    const all = trackerQuery.data ?? [];
    return all.filter(item => {
      if (selectedStatus !== 'ALL' && item.status !== selectedStatus) {
        return false;
      }
      if (selectedType !== 'ALL' && item.mediaType !== selectedType) {
        return false;
      }
      return true;
    });
  }, [selectedStatus, selectedType, trackerQuery.data]);

  // Quick +1 progress button with Optimistic UI (SRS FR-ANI-04)
  const incrementMutation = useMutation({
    mutationFn: (entry: TrackerEntry) =>
      trackerApi.update(entry.id, { incrementBy: 1 }),
    onMutate: async entry => {
      await queryClient.cancelQueries({ queryKey: ['my-tracker'] });
      const prev = queryClient.getQueryData<TrackerEntry[]>(['my-tracker']);
      queryClient.setQueryData<TrackerEntry[]>(['my-tracker'], old =>
        (old ?? []).map(item => {
          if (item.id !== entry.id) {
            return item;
          }
          const rawNext = item.progress + 1;
          const nextProgress =
            item.totalUnits && item.totalUnits > 0
              ? Math.min(rawNext, item.totalUnits)
              : rawNext;
          const nextStatus =
            item.totalUnits && nextProgress >= item.totalUnits
              ? 'COMPLETED'
              : item.status === 'PLAN_TO'
                ? 'IN_PROGRESS'
                : item.status;
          return { ...item, progress: nextProgress, status: nextStatus };
        }),
      );
      return { prev };
    },
    onError: (err, _entry, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(['my-tracker'], ctx.prev);
      }
      Alert.alert('Không thể tăng tiến độ', extractApiError(err));
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['my-tracker'] });
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
  });

  function renderItem({ item }: { item: TrackerEntry }) {
    const statusObj =
      TRACKER_STATUS_OPTIONS.find(s => s.key === item.status) ||
      TRACKER_STATUS_OPTIONS[0];
    const ratio =
      item.totalUnits && item.totalUnits > 0
        ? Math.min(1, item.progress / item.totalUnits)
        : 0;
    const isMaxed =
      Boolean(item.totalUnits) && item.progress >= (item.totalUnits ?? 0);

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          setModalTarget({
            existingId: item.id,
            malId: item.malId,
            mediaType: item.mediaType,
            title: item.title,
            coverUrl: item.coverUrl,
            status: item.status,
            progress: item.progress,
            totalUnits: item.totalUnits,
            personalScore: item.personalScore,
            note: item.note,
          })
        }>
        <Card style={styles.itemCard}>
          {item.coverUrl ? (
            <Image source={{ uri: item.coverUrl }} style={styles.cover} />
          ) : (
            <View
              style={[
                styles.cover,
                styles.coverPlaceholder,
                { backgroundColor: colors.primarySoft },
              ]}>
              <BookOpen size={22} color={colors.primary} />
            </View>
          )}

          <View style={styles.itemBody}>
            <Text
              style={[typography.subtitle, { color: colors.textPrimary }]}
              numberOfLines={2}>
              {item.title}
            </Text>

            <View style={styles.badgeRow}>
              <Badge label={MEDIA_TYPE_LABELS[item.mediaType]} />
              <Badge label={statusObj.label} color={statusObj.color} />
              {item.personalScore ? (
                <View style={styles.scoreBadge}>
                  <Star size={12} color={colors.warning} fill={colors.warning} />
                  <Text
                    style={[
                      typography.micro,
                      styles.scoreNum,
                      { color: colors.textPrimary },
                    ]}>
                    {item.personalScore}
                  </Text>
                </View>
              ) : null}
            </View>

            <View style={styles.progressRow}>
              <View style={styles.progressInfo}>
                <Text
                  style={[typography.caption, { color: colors.textSecondary }]}>
                  Tiến độ: {item.progress}
                  {item.totalUnits ? ` / ${item.totalUnits}` : ''}
                </Text>
                {item.totalUnits ? (
                  <View
                    style={[
                      styles.progressTrack,
                      { backgroundColor: colors.primarySoft },
                    ]}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.round(ratio * 100)}%`,
                          backgroundColor: colors.primary,
                        },
                      ]}
                    />
                  </View>
                ) : null}
              </View>

              <TouchableOpacity
                disabled={isMaxed}
                onPress={() => incrementMutation.mutate(item)}
                style={[
                  styles.plusOneBtn,
                  {
                    backgroundColor: isMaxed ? colors.border : colors.primary,
                  },
                ]}>
                <Plus size={14} color="#FFFFFF" />
                <Text style={[typography.micro, styles.plusOneText]}>+1</Text>
              </TouchableOpacity>
            </View>

            {item.note ? (
              <Text
                style={[typography.caption, { color: colors.textSecondary }]}
                numberOfLines={1}>
                “{item.note}”
              </Text>
            ) : null}
          </View>
        </Card>
      </TouchableOpacity>
    );
  }

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          Nhật ký xem & đọc cá nhân
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterStrip}
        contentContainerStyle={styles.chipContent}>
        {TYPE_FILTERS.map(t => {
          const active = selectedType === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setSelectedType(t.key)}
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
                  {
                    color: active ? colors.textOnPrimary : colors.textSecondary,
                  },
                ]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterStrip}
        contentContainerStyle={styles.chipContent}>
        <TouchableOpacity
          onPress={() => setSelectedStatus('ALL')}
          style={[
            styles.chip,
            {
              backgroundColor:
                selectedStatus === 'ALL' ? colors.primarySoft : colors.surface,
              borderColor:
                selectedStatus === 'ALL' ? colors.primary : colors.border,
            },
          ]}>
          <Text
            style={[
              typography.micro,
              {
                color:
                  selectedStatus === 'ALL'
                    ? colors.primary
                    : colors.textSecondary,
              },
            ]}>
            Mọi trạng thái
          </Text>
        </TouchableOpacity>
        {TRACKER_STATUS_OPTIONS.map(st => {
          const active = selectedStatus === st.key;
          return (
            <TouchableOpacity
              key={st.key}
              onPress={() => setSelectedStatus(st.key)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? colors.primarySoft : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}>
              <Text
                style={[
                  typography.micro,
                  { color: active ? colors.primary : colors.textSecondary },
                ]}>
                {st.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {trackerQuery.isLoading ? (
        <SkeletonCardList count={3} />
      ) : trackerQuery.isError ? (
        <ErrorRetryView
          message={extractApiError(trackerQuery.error)}
          onRetry={() => trackerQuery.refetch()}
        />
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={trackerQuery.isRefetching}
              onRefresh={() => trackerQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Chưa có tác phẩm nào"
              subtitle="Tìm Anime, Manga hoặc Light Novel tại tab Explore và bấm Lưu vào nhật ký!"
            />
          }
        />
      )}

      <UpdateProgressModal
        visible={Boolean(modalTarget)}
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ['my-tracker'] });
          queryClient.invalidateQueries({ queryKey: ['user-profile'] });
        }}
      />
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
  filterStrip: {
    flexGrow: 0,
  },
  chipContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: 6,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  itemCard: {
    flexDirection: 'row',
    padding: spacing.md,
  },
  cover: {
    width: 72,
    height: 102,
    borderRadius: radius.sm,
  },
  coverPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 6,
  },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreNum: {
    marginLeft: 3,
  },
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  progressInfo: {
    flex: 1,
    gap: 4,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  plusOneBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  plusOneText: {
    color: '#FFFFFF',
    marginLeft: 2,
  },
});
