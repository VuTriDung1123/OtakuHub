import React from 'react';
import {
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
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { BookMarked, Search, Star } from 'lucide-react-native';
import {
  ErrorRetryView,
  ScreenContainer,
  SkeletonBox,
} from '../../../components';
import { ExploreStackParamList } from '../../../navigation/types';
import { jikanClient, JikanMediaItem } from '../../../services/jikanClient';
import { radius, shadows, spacing, typography, useAppTheme } from '../../../theme';

type Nav = NativeStackNavigationProp<ExploreStackParamList, 'ExploreHome'>;

const STALE_15_MIN = 15 * 60 * 1000;

interface MediaSectionProps {
  title: string;
  items?: JikanMediaItem[];
  loading: boolean;
  error: unknown;
  onRetry: () => void;
  onSelect: (item: JikanMediaItem) => void;
}

function MediaCarouselSection({
  title,
  items,
  loading,
  error,
  onRetry,
  onSelect,
}: MediaSectionProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.section}>
      <Text
        style={[
          typography.h3,
          styles.sectionTitle,
          { color: colors.textPrimary },
        ]}>
        {title}
      </Text>

      {loading ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.carouselPadding}>
          {[0, 1, 2, 3].map(idx => (
            <View key={idx} style={styles.mediaCard}>
              <SkeletonBox width={132} height={186} borderRadius={radius.md} />
              <SkeletonBox width={110} height={14} style={styles.mt8} />
            </View>
          ))}
        </ScrollView>
      ) : error ? (
        <ErrorRetryView
          title="Jikan API tạm thời bận"
          message={
            error instanceof Error
              ? error.message
              : 'Không thể tải dữ liệu từ MyAnimeList/Jikan.'
          }
          onRetry={onRetry}
        />
      ) : (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={items ?? []}
          keyExtractor={item => `${item.mediaType}-${item.malId}`}
          contentContainerStyle={styles.carouselPadding}
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => onSelect(item)}
              style={styles.mediaCard}>
              <View
                style={[
                  styles.posterWrap,
                  shadows.card,
                  { backgroundColor: colors.surface },
                ]}>
                {item.coverUrl ? (
                  <Image
                    source={{ uri: item.coverUrl }}
                    style={styles.poster}
                    resizeMode="cover"
                  />
                ) : null}
                {item.score ? (
                  <View
                    style={[
                      styles.scorePill,
                      { backgroundColor: colors.overlay },
                    ]}>
                    <Star size={11} color="#FFD166" fill="#FFD166" />
                    <Text style={[typography.micro, styles.scorePillText]}>
                      {item.score.toFixed(1)}
                    </Text>
                  </View>
                ) : null}
              </View>
              <Text
                style={[
                  typography.caption,
                  styles.mediaTitle,
                  { color: colors.textPrimary },
                ]}
                numberOfLines={2}>
                {item.title}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

export function ExploreScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();

  const seasonalQuery = useQuery({
    queryKey: ['jikan', 'seasonal'],
    queryFn: () => jikanClient.getSeasonalAnime(12),
    staleTime: STALE_15_MIN,
  });

  const topAnimeQuery = useQuery({
    queryKey: ['jikan', 'top-anime'],
    queryFn: () => jikanClient.getTopAnime(12),
    staleTime: STALE_15_MIN,
  });

  const topMangaQuery = useQuery({
    queryKey: ['jikan', 'top-manga'],
    queryFn: () => jikanClient.getTopManga(12),
    staleTime: STALE_15_MIN,
  });

  const topLnQuery = useQuery({
    queryKey: ['jikan', 'top-ln'],
    queryFn: () => jikanClient.getTopLightNovels(12),
    staleTime: STALE_15_MIN,
  });

  const isRefreshing =
    seasonalQuery.isRefetching ||
    topAnimeQuery.isRefetching ||
    topMangaQuery.isRefetching ||
    topLnQuery.isRefetching;

  function handleRefreshAll() {
    seasonalQuery.refetch();
    topAnimeQuery.refetch();
    topMangaQuery.refetch();
    topLnQuery.refetch();
  }

  function openDetail(item: JikanMediaItem) {
    navigation.navigate('AnimeDetail', {
      malId: item.malId,
      mediaType: item.mediaType,
      title: item.title,
      coverUrl: item.coverUrl ?? undefined,
    });
  }

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[typography.h2, { color: colors.textPrimary }]}>
          Khám phá 2D
        </Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ReadingLog')}
          style={[
            styles.libraryBtn,
            {
              backgroundColor: colors.primarySoft,
              borderColor: colors.primaryLight,
            },
          ]}>
          <BookMarked size={16} color={colors.primary} />
          <Text
            style={[
              typography.caption,
              styles.libraryLabel,
              { color: colors.primary },
            ]}>
            Nhật ký
          </Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => navigation.navigate('AnimeSearch')}
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Search size={18} color={colors.textSecondary} />
        <Text
          style={[
            typography.body,
            styles.searchPlaceholder,
            { color: colors.textSecondary },
          ]}>
          Tìm Anime, Manga, Light Novel...
        </Text>
      </TouchableOpacity>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefreshAll}
            tintColor={colors.primary}
          />
        }>
        <MediaCarouselSection
          title="🌸 Anime đang chiếu theo mùa"
          items={seasonalQuery.data}
          loading={seasonalQuery.isLoading}
          error={seasonalQuery.isError ? seasonalQuery.error : null}
          onRetry={() => seasonalQuery.refetch()}
          onSelect={openDetail}
        />

        <MediaCarouselSection
          title="🏆 Bảng xếp hạng Top Anime"
          items={topAnimeQuery.data}
          loading={topAnimeQuery.isLoading}
          error={topAnimeQuery.isError ? topAnimeQuery.error : null}
          onRetry={() => topAnimeQuery.refetch()}
          onSelect={openDetail}
        />

        <MediaCarouselSection
          title="📚 Top Manga nổi bật"
          items={topMangaQuery.data}
          loading={topMangaQuery.isLoading}
          error={topMangaQuery.isError ? topMangaQuery.error : null}
          onRetry={() => topMangaQuery.refetch()}
          onSelect={openDetail}
        />

        <MediaCarouselSection
          title="✨ Light Novel được yêu thích"
          items={topLnQuery.data}
          loading={topLnQuery.isLoading}
          error={topLnQuery.isError ? topLnQuery.error : null}
          onRetry={() => topLnQuery.refetch()}
          onSelect={openDetail}
        />
      </ScrollView>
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
  libraryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  libraryLabel: {
    marginLeft: 6,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  searchPlaceholder: {
    marginLeft: spacing.sm,
  },
  scrollContent: {
    paddingBottom: spacing.xxxl,
  },
  section: {
    marginTop: spacing.lg,
  },
  sectionTitle: {
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  carouselPadding: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  mediaCard: {
    width: 132,
  },
  posterWrap: {
    width: 132,
    height: 186,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  poster: {
    width: '100%',
    height: '100%',
  },
  scorePill: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  scorePillText: {
    color: '#FFFFFF',
    marginLeft: 3,
  },
  mediaTitle: {
    marginTop: spacing.xs + 2,
    fontWeight: '600',
  },
  mt8: { marginTop: 8 },
});
