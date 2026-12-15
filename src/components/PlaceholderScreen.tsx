import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EmptyState, ScreenContainer } from '../components';
import { spacing, typography, useAppTheme } from '../theme';

interface PlaceholderScreenProps {
  title: string;
  subtitle: string;
}

export function PlaceholderScreen({ title, subtitle }: PlaceholderScreenProps) {
  const { colors } = useAppTheme();
  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={[typography.h2, { color: colors.textPrimary }]}>{title}</Text>
      </View>
      <EmptyState title={title} subtitle={subtitle} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
});
