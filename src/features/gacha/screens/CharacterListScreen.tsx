import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, RotateCcw, Search, Star } from 'lucide-react-native';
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
import { GachaCharacter, wikiApi } from '../../../services/wikiApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';

type Nav = NativeStackNavigationProp<WikiStackParamList, 'CharacterList'>;
type Route = RouteProp<WikiStackParamList, 'CharacterList'>;

export function CharacterListScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { gameSlug, gameName, accentColor } = route.params;

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedRarity, setSelectedRarity] = useState<number | undefined>();
  const [selectedElement, setSelectedElement] = useState<string | undefined>();
  const [selectedWeapon, setSelectedWeapon] = useState<string | undefined>();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const query = useQuery({
    queryKey: [
      'wiki',
      'characters',
      gameSlug,
      debouncedSearch,
      selectedRarity,
      selectedElement,
      selectedWeapon,
    ],
    queryFn: () =>
      wikiApi.listCharacters(gameSlug, {
        search: debouncedSearch || undefined,
        rarity: selectedRarity,
        element: selectedElement,
        weaponType: selectedWeapon,
      }),
    staleTime: 15 * 60 * 1000,
  });

  const hasFilters = Boolean(
    debouncedSearch || selectedRarity || selectedElement || selectedWeapon,
  );

  function resetFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedRarity(undefined);
    setSelectedElement(undefined);
    setSelectedWeapon(undefined);
  }

  function renderCharacter({ item }: { item: GachaCharacter }) {
    return (
      <TouchableOpacity
        activeOpacity={0.86}
        onPress={() =>
          navigation.navigate('CharacterDetail', {
            characterId: item.id,
            characterName: item.name,
            accentColor,
          })
        }
        style={styles.gridCell}>
        <Card style={styles.charCard} padded={false}>
          <View style={styles.avatarWrap}>
            <Image source={{ uri: item.avatarUrl }} style={styles.avatar} />
            <View
              style={[
                styles.rarityBadge,
                { backgroundColor: colors.overlay },
              ]}>
              <Star size={11} color="#FFD166" fill="#FFD166" />
              <Text style={[typography.micro, styles.rarityText]}>
                {item.rarity}★
              </Text>
            </View>
          </View>
          <View style={styles.charInfo}>
            <Text
              style={[typography.subtitle, { color: colors.textPrimary }]}
              numberOfLines={1}>
              {item.name}
            </Text>
            <View style={styles.metaBadges}>
              <Badge label={item.element} color={accentColor} />
            </View>
            <Text
              style={[typography.micro, { color: colors.textSecondary }]}
              numberOfLines={1}>
              {item.weaponType} • {item.role}
            </Text>
          </View>
        </Card>
      </TouchableOpacity>
    );
  }

  const facets = query.data?.facets;

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={[typography.h3, styles.headerTitle, { color: colors.textPrimary }]}
          numberOfLines={1}>
          {gameName}
        </Text>
        {hasFilters ? (
          <TouchableOpacity onPress={resetFilters}>
            <RotateCcw size={18} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.spacer} />
        )}
      </View>

      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}>
        <Search size={16} color={colors.textSecondary} />
        <TextInput
          placeholder="Tìm theo tên nhân vật..."
          placeholderTextColor={colors.textSecondary}
          value={searchInput}
          onChangeText={setSearchInput}
          style={[typography.body, styles.searchInput, { color: colors.textPrimary }]}
        />
      </View>

      {facets ? (
        <View style={styles.filtersBlock}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}>
            {facets.rarities.map(r => {
              const active = selectedRarity === r;
              return (
                <TouchableOpacity
                  key={`r-${r}`}
                  onPress={() => setSelectedRarity(active ? undefined : r)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? accentColor : colors.surface,
                      borderColor: active ? accentColor : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      typography.micro,
                      active
                        ? styles.whiteText
                        : { color: colors.textSecondary },
                    ]}>
                    {r}★
                  </Text>
                </TouchableOpacity>
              );
            })}
            {facets.elements.map(el => {
              const active = selectedElement === el;
              return (
                <TouchableOpacity
                  key={`el-${el}`}
                  onPress={() => setSelectedElement(active ? undefined : el)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? accentColor : colors.surface,
                      borderColor: active ? accentColor : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      typography.micro,
                      active
                        ? styles.whiteText
                        : { color: colors.textSecondary },
                    ]}>
                    {el}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}>
            {facets.weaponTypes.map(w => {
              const active = selectedWeapon === w;
              return (
                <TouchableOpacity
                  key={`w-${w}`}
                  onPress={() => setSelectedWeapon(active ? undefined : w)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? colors.primarySoft
                        : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                    },
                  ]}>
                  <Text
                    style={[
                      typography.micro,
                      { color: active ? colors.primary : colors.textSecondary },
                    ]}>
                    {w}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {query.isLoading ? (
        <SkeletonCardList count={3} />
      ) : query.isError ? (
        <ErrorRetryView
          message={extractApiError(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : (
        <FlatList
          data={query.data?.characters ?? []}
          keyExtractor={item => String(item.id)}
          numColumns={2}
          removeClippedSubviews
          columnWrapperStyle={styles.columnWrap}
          contentContainerStyle={styles.listContent}
          renderItem={renderCharacter}
          refreshControl={
            <RefreshControl
              refreshing={query.isRefetching}
              onRefresh={() => query.refetch()}
              tintColor={accentColor}
            />
          }
          ListEmptyComponent={
            <EmptyState
              title="Không có nhân vật khớp bộ lọc"
              subtitle="Thử bỏ bớt điều kiện lọc hoặc tìm tên khác."
              actionLabel={hasFilters ? 'Xóa bộ lọc' : undefined}
              onAction={hasFilters ? resetFilters : undefined}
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
  spacer: { width: 20 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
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
  filtersBlock: {
    marginTop: spacing.sm,
    gap: 6,
  },
  chipRow: {
    paddingHorizontal: spacing.lg,
    gap: spacing.xs + 2,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  whiteText: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },
  columnWrap: {
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  gridCell: {
    width: '48.2%',
  },
  charCard: {
    overflow: 'hidden',
  },
  avatarWrap: {
    height: 144,
    position: 'relative',
  },
  avatar: {
    width: '100%',
    height: '100%',
  },
  rarityBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  rarityText: {
    color: '#FFFFFF',
    marginLeft: 3,
  },
  charInfo: {
    padding: spacing.md,
    gap: 6,
  },
  metaBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
