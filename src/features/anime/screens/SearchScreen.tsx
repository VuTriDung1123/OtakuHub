import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Search, Star } from 'lucide-react-native';
import {
  Badge,
  Card,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { ExploreStackParamList } from '../../../navigation/types';
import { jikanClient, JikanMediaItem } from '../../../services/jikanClient';
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { MEDIA_TYPE_LABELS, MediaType } from '../../../utils/constants';

type Nav = NativeStackNavigationProp<ExploreStackParamList, 'AnimeSearch'>;
type Route = RouteProp<ExploreStackParamList, 'AnimeSearch'>;

const MEDIA_TYPES: MediaType[] = ['ANIME', 'MANGA', 'LIGHT_NOVEL'];

export function SearchScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();

  const [mediaType, setMediaType] = useState<MediaType>(
    route.params?.initialType || 'ANIME',
  );
  const [rawQuery, setRawQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

  // 500ms Debounce to prevent excessive Jikan API calls (SRS FR-ANI-02)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(rawQuery.trim());
    }, 500);
    return () => clearTimeout(timer);
  }, [rawQuery]);

  const searchQuery = useQuery({
    queryKey: ['jikan', 'search', mediaType, debouncedQuery],
    queryFn: () => jikanClient.searchMedia(debouncedQuery, mediaType),
    enabled: debouncedQuery.length >= 2,
    staleTime: 10 * 60 * 1000,
  });

  function renderResult({ item }: { item: JikanMediaItem }) {
    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() =>
          navigation.navigate('AnimeDetail', {
            malId: item.malId,
            mediaType: item.mediaType,
            title: item.title,
            coverUrl: item.coverUrl ?? undefined,
          })
        }>
        <Card style={styles.resultCard}>
          {item.coverUrl ? (
            <Image source={{ uri: item.coverUrl }} style={styles.poster} />
          ) : (
            <View
              style={[styles.poster, { backgroundColor: colors.primarySoft }]}
            />
          )}
          <View style={styles.resultBody}>
            <Text
              style={[typography.subtitle, { color: colors.textPrimary }]}
              numberOfLines={2}>
              {item.title}
            </Text>
            <View style={styles.metaRow}>
              <Badge label={MEDIA_TYPE_LABELS[item.mediaType]} />
              {item.score ? (
                <View style={styles.scoreRow}>
                  <Star size={12} color={colors.warning} fill={colors.warning} />
                  <Text
                    style={[
                      typography.caption,
                      styles.scoreLabel,
                      { color: colors.textPrimary },
                    ]}>
                    {item.score.toFixed(1)}
                  </Text>
                </View>
              ) : null}
              {item.totalUnits ? (
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.totalUnits}{' '}
                  {item.mediaType === 'ANIME' ? 'tập' : 'chương/vol'}
                </Text>
              ) : null}
            </View>
            {item.genres.length > 0 ? (
              <Text
                style={[typography.caption, { color: colors.textSecondary }]}
                numberOfLines={1}>
                {item.genres.slice(0, 3).join(' • ')}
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
        <View
          style={[
            styles.inputBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <Search size={16} color={colors.textSecondary} />
          <TextInput
            autoFocus
            placeholder="Nhập tên tác phẩm (tối thiểu 2 ký tự)..."
            placeholderTextColor={colors.textSecondary}
            value={rawQuery}
            onChangeText={setRawQuery}
            style={[
              typography.body,
              styles.input,
              { color: colors.textPrimary },
            ]}
          />
        </View>
      </View>

      <View style={styles.typeRow}>
        {MEDIA_TYPES.map(type => {
          const active = mediaType === type;
          return (
            <TouchableOpacity
              key={type}
              onPress={() => setMediaType(type)}
              style={[
                styles.typePill,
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
                {MEDIA_TYPE_LABELS[type]}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {debouncedQuery.length < 2 ? (
        <EmptyState
          title="Tìm kiếm kho dữ liệu MyAnimeList"
          subtitle="Nhập ít nhất 2 ký tự để tìm Anime, Manga hoặc Light Novel."
        />
      ) : searchQuery.isLoading ? (
        <SkeletonCardList count={3} />
      ) : searchQuery.isError ? (
        <ErrorRetryView
          title="Không thể tìm kiếm lúc này"
          message={
            searchQuery.error instanceof Error
              ? searchQuery.error.message
              : 'Vui lòng thử lại sau giây lát.'
          }
          onRetry={() => searchQuery.refetch()}
        />
      ) : (
        <FlatList
          data={searchQuery.data ?? []}
          keyExtractor={item => `${item.mediaType}-${item.malId}`}
          renderItem={renderResult}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <EmptyState
              title="Không tìm thấy kết quả phù hợp"
              subtitle={`Thử từ khóa khác cho "${debouncedQuery}".`}
            />
          }
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    gap: spacing.sm,
  },
  inputBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    height: 42,
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    paddingVertical: 0,
  },
  typeRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  typePill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },
  resultCard: {
    flexDirection: 'row',
    padding: spacing.md,
  },
  poster: {
    width: 68,
    height: 98,
    borderRadius: radius.sm,
  },
  resultBody: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  scoreLabel: {
    marginLeft: 4,
    fontWeight: '700',
  },
});
