import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookmarkCheck,
  BookmarkPlus,
  PlayCircle,
  Star,
} from 'lucide-react-native';
import {
  Badge,
  Card,
  ErrorRetryView,
  SakuraButton,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { ExploreStackParamList } from '../../../navigation/types';
import { jikanClient } from '../../../services/jikanClient';
import { trackerApi } from '../../../services/trackerApi';
import { radius, shadows, spacing, typography, useAppTheme } from '../../../theme';
import { MEDIA_TYPE_LABELS } from '../../../utils/constants';
import { UpdateProgressModal } from '../../manga/components/UpdateProgressModal';

type Route = RouteProp<ExploreStackParamList, 'AnimeDetail'>;

export function AnimeDetailScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const queryClient = useQueryClient();
  const { malId, mediaType } = route.params;

  const [modalVisible, setModalVisible] = useState(false);

  const detailQuery = useQuery({
    queryKey: ['jikan', 'detail', mediaType, malId],
    queryFn: () => jikanClient.getMediaDetail(malId, mediaType),
    staleTime: 20 * 60 * 1000,
  });

  const trackerQuery = useQuery({
    queryKey: ['my-tracker'],
    queryFn: () => trackerApi.list(),
  });

  const existingTracker = useMemo(
    () =>
      (trackerQuery.data ?? []).find(
        item => item.malId === malId && item.mediaType === mediaType,
      ),
    [malId, mediaType, trackerQuery.data],
  );

  async function openExternalUrl(url: string) {
    if (!url.startsWith('https://')) {
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Không thể mở liên kết', url);
    }
  }

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={[typography.h3, styles.headerTitle, { color: colors.textPrimary }]}
          numberOfLines={1}>
          {detailQuery.data?.title || route.params.title || 'Chi tiết tác phẩm'}
        </Text>
        <View style={styles.spacer} />
      </View>

      {detailQuery.isLoading ? (
        <SkeletonCardList count={2} />
      ) : detailQuery.isError || !detailQuery.data ? (
        <ErrorRetryView
          message={
            detailQuery.error instanceof Error
              ? detailQuery.error.message
              : 'Không thể tải chi tiết tác phẩm.'
          }
          onRetry={() => detailQuery.refetch()}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.heroRow}>
            {detailQuery.data.coverUrl ? (
              <View style={[styles.coverWrap, shadows.card]}>
                <Image
                  source={{ uri: detailQuery.data.coverUrl }}
                  style={styles.cover}
                />
              </View>
            ) : null}

            <View style={styles.heroMeta}>
              <Badge label={MEDIA_TYPE_LABELS[detailQuery.data.mediaType]} />
              <Text
                style={[
                  typography.h2,
                  styles.title,
                  { color: colors.textPrimary },
                ]}>
                {detailQuery.data.title}
              </Text>
              {detailQuery.data.titleJapanese ? (
                <Text
                  style={[typography.caption, { color: colors.textSecondary }]}>
                  {detailQuery.data.titleJapanese}
                </Text>
              ) : null}

              <View style={styles.statBadges}>
                {detailQuery.data.score ? (
                  <View
                    style={[
                      styles.statPill,
                      { backgroundColor: colors.primarySoft },
                    ]}>
                    <Star
                      size={14}
                      color={colors.warning}
                      fill={colors.warning}
                    />
                    <Text
                      style={[
                        typography.bodyBold,
                        styles.statText,
                        { color: colors.textPrimary },
                      ]}>
                      {detailQuery.data.score.toFixed(2)}
                    </Text>
                  </View>
                ) : null}
                {detailQuery.data.totalUnits ? (
                  <View
                    style={[
                      styles.statPill,
                      { backgroundColor: colors.surface },
                    ]}>
                    <Text
                      style={[
                        typography.caption,
                        { color: colors.textSecondary },
                      ]}>
                      {detailQuery.data.totalUnits}{' '}
                      {detailQuery.data.mediaType === 'ANIME'
                        ? 'tập'
                        : 'chương/vol'}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          <View style={styles.actionsRow}>
            <SakuraButton
              title={
                existingTracker
                  ? `Trong nhật ký (${existingTracker.progress}${existingTracker.totalUnits ? `/${existingTracker.totalUnits}` : ''})`
                  : 'Lưu vào nhật ký'
              }
              icon={
                existingTracker ? (
                  <BookmarkCheck size={18} color="#FFFFFF" />
                ) : (
                  <BookmarkPlus size={18} color="#FFFFFF" />
                )
              }
              onPress={() => setModalVisible(true)}
              style={styles.flexBtn}
            />

            {detailQuery.data.trailerUrl ? (
              <SakuraButton
                title="Trailer"
                variant="secondary"
                icon={<PlayCircle size={18} color={colors.primary} />}
                onPress={() => openExternalUrl(detailQuery.data!.trailerUrl!)}
              />
            ) : null}
          </View>

          {detailQuery.data.genres.length > 0 ? (
            <View style={styles.genresWrap}>
              {detailQuery.data.genres.map(genre => (
                <Badge key={genre} label={genre} />
              ))}
            </View>
          ) : null}

          <Card style={styles.synopsisCard}>
            <Text
              style={[
                typography.subtitle,
                styles.sectionHeading,
                { color: colors.textPrimary },
              ]}>
              Tóm tắt cốt truyện
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              {detailQuery.data.synopsis || 'Chưa có mô tả nội dung.'}
            </Text>
          </Card>

          <UpdateProgressModal
            visible={modalVisible}
            target={{
              existingId: existingTracker?.id,
              malId: detailQuery.data.malId,
              mediaType: detailQuery.data.mediaType,
              title: detailQuery.data.title,
              coverUrl: detailQuery.data.coverUrl,
              status: existingTracker?.status ?? 'IN_PROGRESS',
              progress: existingTracker?.progress ?? 0,
              totalUnits: detailQuery.data.totalUnits,
              personalScore: existingTracker?.personalScore ?? null,
              note: existingTracker?.note ?? null,
            }}
            onClose={() => setModalVisible(false)}
            onSaved={() => {
              queryClient.invalidateQueries({ queryKey: ['my-tracker'] });
              queryClient.invalidateQueries({ queryKey: ['user-profile'] });
            }}
          />
        </ScrollView>
      )}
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
    gap: spacing.sm,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
  },
  spacer: { width: 22 },
  scroll: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  heroRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  coverWrap: {
    width: 124,
    height: 180,
    borderRadius: radius.md,
  },
  cover: {
    width: 124,
    height: 180,
    borderRadius: radius.md,
  },
  heroMeta: {
    flex: 1,
    gap: 6,
  },
  title: {
    marginTop: 2,
  },
  statBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  statText: {
    marginLeft: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  flexBtn: {
    flex: 1,
  },
  genresWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  synopsisCard: {
    marginTop: spacing.lg,
  },
  sectionHeading: {
    marginBottom: spacing.sm,
  },
});
