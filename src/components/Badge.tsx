import React from 'react';
import { StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { radius, spacing, typography, useAppTheme } from '../theme';

interface BadgeProps {
  label: string;
  color?: string;
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function Badge({ label, color, textColor, style }: BadgeProps) {
  const { colors } = useAppTheme();
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: color ? `${color}22` : colors.primarySoft,
          borderColor: color ? `${color}55` : colors.primaryLight,
        },
        style,
      ]}>
      <Text
        style={[
          typography.micro,
          { color: textColor || color || colors.primary },
        ]}
        numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.full,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
});
