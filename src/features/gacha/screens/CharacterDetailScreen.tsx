import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Shield, Sparkles, Star, Sword, Zap } from 'lucide-react-native';
import {
  Badge,
  Card,
  ErrorRetryView,
  ScreenContainer,
  SkeletonCardList,
} from '../../../components';
import { WikiStackParamList } from '../../../navigation/types';
import { extractApiError } from '../../../services/axiosClient';
import { wikiApi } from '../../../services/wikiApi';
import { radius, spacing, typography, useAppTheme } from '../../../theme';

type Route = RouteProp<WikiStackParamList, 'CharacterDetail'>;

export function CharacterDetailScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { characterId, characterName, accentColor } = route.params;

  const query = useQuery({
    queryKey: ['wiki', 'character', characterId],
    queryFn: () => wikiApi.getCharacterDetail(characterId),
    staleTime: 30 * 60 * 1000,
  });

  const detail = query.data;
  const accent = detail?.game?.accentColor || accentColor || colors.primary;
  const isUma = detail?.game?.slug === 'uma-musume';

  return (
    <ScreenContainer edges={['top']}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={[typography.h3, styles.headerTitle, { color: colors.textPrimary }]}
          numberOfLines={1}>
          {detail?.name || characterName || 'Chi tiết nhân vật'}
        </Text>
        <View style={styles.spacer} />
      </View>

      {query.isLoading ? (
        <SkeletonCardList count={2} />
      ) : query.isError || !detail ? (
        <ErrorRetryView
          message={extractApiError(query.error)}
          onRetry={() => query.refetch()}
        />
      ) : (
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={[styles.heroCard, { borderColor: accent }]}>
            <Image
              source={{ uri: detail.splashArtUrl }}
              style={styles.splashArt}
              resizeMode="cover"
            />
            <View style={[styles.heroFooter, { backgroundColor: colors.surface }]}>
              <View style={styles.nameRow}>
                <Text style={[typography.h1, { color: colors.textPrimary }]}>
                  {detail.name}
                </Text>
                <View style={styles.starsRow}>
                  {Array.from({ length: detail.rarity }).map((_, idx) => (
                    <Star
                      key={idx}
                      size={16}
                      color="#FFD166"
                      fill="#FFD166"
                    />
                  ))}
                </View>
              </View>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {detail.game.name}
              </Text>
              <View style={styles.badgesRow}>
                <Badge label={detail.element} color={accent} />
                <Badge label={detail.weaponType} />
                <Badge label={detail.role} />
              </View>
            </View>
          </View>

          <Card style={styles.sectionCard}>
            <Text style={[typography.h3, styles.sectionTitle, { color: colors.textPrimary }]}>
              Tiểu sử
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              {detail.lore}
            </Text>
          </Card>

          {detail.stats ? (
            <>
              <Card style={styles.sectionCard}>
                <Text
                  style={[
                    typography.h3,
                    styles.sectionTitle,
                    { color: colors.textPrimary },
                  ]}>
                  {isUma
                    ? 'Chỉ số cốt lõi (Build chuẩn)'
                    : 'Chỉ số cơ bản (Cấp tối đa)'}
                </Text>

                <View style={styles.coreStatsRow}>
                  <View
                    style={[
                      styles.coreStatBox,
                      { backgroundColor: colors.background },
                    ]}>
                    <Zap size={18} color={colors.success} />
                    <Text
                      style={[typography.h3, { color: colors.textPrimary }]}>
                      {detail.stats.baseHp}
                    </Text>
                    <Text
                      style={[
                        typography.micro,
                        { color: colors.textSecondary },
                      ]}>
                      {isUma ? 'Stamina' : 'Base HP'}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.coreStatBox,
                      { backgroundColor: colors.background },
                    ]}>
                    <Sword size={18} color={colors.error} />
                    <Text
                      style={[typography.h3, { color: colors.textPrimary }]}>
                      {detail.stats.baseAtk}
                    </Text>
                    <Text
                      style={[
                        typography.micro,
                        { color: colors.textSecondary },
                      ]}>
                      {isUma ? 'Speed' : 'Base ATK'}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.coreStatBox,
                      { backgroundColor: colors.background },
                    ]}>
                    <Shield size={18} color={accent} />
                    <Text
                      style={[typography.h3, { color: colors.textPrimary }]}>
                      {detail.stats.baseDef}
                    </Text>
                    <Text
                      style={[
                        typography.micro,
                        { color: colors.textSecondary },
                      ]}>
                      {isUma ? 'Power' : 'Base DEF'}
                    </Text>
                  </View>
                </View>

                <View style={styles.extraList}>
                  {Object.entries(detail.stats.extraStats || {}).map(
                    ([k, v]) => (
                      <View
                        key={k}
                        style={[
                          styles.extraRow,
                          { borderTopColor: colors.border },
                        ]}>
                        <Text
                          style={[
                            typography.caption,
                            { color: colors.textSecondary },
                          ]}>
                          {k}
                        </Text>
                        <Text
                          style={[
                            typography.bodyBold,
                            styles.extraVal,
                            { color: colors.textPrimary },
                          ]}>
                          {String(v)}
                        </Text>
                      </View>
                    ),
                  )}
                </View>
              </Card>

              <Card style={styles.sectionCard}>
                <View style={styles.skillsHeading}>
                  <Sparkles size={18} color={accent} />
                  <Text
                    style={[
                      typography.h3,
                      styles.skillsTitle,
                      { color: colors.textPrimary },
                    ]}>
                    Bộ kỹ năng
                  </Text>
                </View>

                <View style={styles.skillsList}>
                  {(detail.stats.skills || []).map((skill, idx) => (
                    <View
                      key={`${skill.name}-${idx}`}
                      style={[
                        styles.skillBox,
                        {
                          backgroundColor: colors.background,
                          borderColor: colors.border,
                        },
                      ]}>
                      <View style={styles.skillHeader}>
                        <Badge label={skill.type} color={accent} />
                        <Text
                          style={[
                            typography.subtitle,
                            styles.skillName,
                            { color: colors.textPrimary },
                          ]}>
                          {skill.name}
                        </Text>
                      </View>
                      <Text
                        style={[
                          typography.body,
                          { color: colors.textSecondary },
                        ]}>
                        {skill.description}
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>
            </>
          ) : null}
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
    gap: spacing.md,
    paddingBottom: spacing.xxxl,
  },
  heroCard: {
    borderRadius: radius.lg,
    borderWidth: 1.5,
    overflow: 'hidden',
  },
  splashArt: {
    width: '100%',
    height: 220,
  },
  heroFooter: {
    padding: spacing.lg,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginTop: 4,
  },
  sectionCard: {
    gap: spacing.md,
  },
  sectionTitle: {
    marginBottom: 2,
  },
  coreStatsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  coreStatBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    gap: 4,
  },
  extraList: {
    marginTop: spacing.xs,
  },
  extraRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: spacing.md,
  },
  extraVal: {
    flex: 1,
    textAlign: 'right',
  },
  skillsHeading: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  skillsTitle: {
    marginLeft: spacing.sm,
  },
  skillsList: {
    gap: spacing.sm,
  },
  skillBox: {
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 6,
  },
  skillHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  skillName: {
    flex: 1,
  },
});
