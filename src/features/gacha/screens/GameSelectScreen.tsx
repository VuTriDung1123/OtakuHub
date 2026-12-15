import React from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Swords } from 'lucide-react-native';
import {
  Badge,
  Card,
  EmptyState,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { WikiStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { GachaGame, wikiApi } from '../../../services/wikiApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';

type Nav = NativeStackNavigationProp<WikiStackParamList, 'GameSelect'>;

export function GameSelectScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();

  const gamesQuery = useQuery({
    queryKey: ['wiki', 'games'],
    queryFn: () => wikiApi.listGames(),
    staleTime: 30 * 60 * 1000,
  });

  function renderGameCard({ item }: { item: GachaGame }) {
    return (
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() =>
          navigation.navigate('CharacterList', {
            gameSlug: item.slug,
            gameName: item.name,
            accentColor: item.accentColor,
          })
        }>
        <Card style={styles.gameCard}>
          <View
            style={[
              styles.accentStripe,
              { backgroundColor: item.accentColor },
            ]}
          />
          <View style={styles.gameInner}>
            <Image source={{ uri: item.logoUrl }} style={styles.logo} />
            <View style={styles.gameMeta}>
              <View style={styles.titleRow}>
                <Text
                  style={[
                    typography.h3,
                    styles.gameName,
                    { color: colors.textPrimary },
                  ]}>
                  {item.name}
                </Text>
                <ChevronRight size={20} color={item.accentColor} />
              </View>
              <Text
                style={[typography.body, { color: colors.textSecondary }]}
                numberOfLines={3}>
                {item.description}
              </Text>
              <View style={styles.badgeRow}>
                <Badge
                  label={`${item.charactersCount ?? 0} nhân vật`}
                  color={item.accentColor}
                />
              </View>
            </View>
          </View>
        </Card>
      </TouchableOpacity>
    );
  }

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Swords size={22} color={colors.primary} />
        <View style={styles.headerText}>
          <Text style={[typography.h2, { color: colors.textPrimary }]}>
            Gacha Wiki
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>
            Tra cứu chỉ số, kỹ năng & build gợi ý nhanh gọn
          </Text>
        </View>
      </View>

      {gamesQuery.isLoading ? (
        <SkeletonCardList count={3} />
      ) : gamesQuery.isError ? (
        <ErrorRetryView
          message={extractApiError(gamesQuery.error)}
          onRetry={() => gamesQuery.refetch()}
        />
      ) : (
        <FlatList
          data={gamesQuery.data ?? []}
          keyExtractor={item => item.slug}
          renderItem={renderGameCard}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={gamesQuery.isRefetching}
              onRefresh={() => gamesQuery.refetch()}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Chưa có dữ liệu Gacha Wiki"
              subtitle="Hãy chạy script `npm run seed:gacha` ở Backend để nạp Arknights: Endfield, Uma Musume & Honkai: Star Rail."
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
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  headerText: {
    marginLeft: spacing.sm + 2,
  },
  listContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  gameCard: {
    padding: 0,
    overflow: 'hidden',
  },
  accentStripe: {
    height: 6,
    width: '100%',
  },
  gameInner: {
    flexDirection: 'row',
    padding: spacing.lg,
    alignItems: 'flex-start',
  },
  logo: {
    width: 62,
    height: 62,
    borderRadius: radius.md,
  },
  gameMeta: {
    flex: 1,
    marginLeft: spacing.md,
    gap: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  gameName: {
    flex: 1,
  },
  badgeRow: {
    marginTop: 4,
  },
});
