import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import { radius, shadows, spacing, typography, useAppTheme } from '../theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface SakuraButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export function SakuraButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
  testID,
}: SakuraButtonProps) {
  const { colors } = useAppTheme();
  const isDisabled = disabled || loading;

  const variantStyles: Record<
    ButtonVariant,
    { container: ViewStyle; label: TextStyle; spinner: string }
  > = {
    primary: {
      container: {
        backgroundColor: colors.primary,
        ...shadows.soft,
      },
      label: { color: colors.textOnPrimary },
      spinner: colors.textOnPrimary,
    },
    secondary: {
      container: {
        backgroundColor: colors.primarySoft,
        borderWidth: 1,
        borderColor: colors.primaryLight,
      },
      label: { color: colors.primary },
      spinner: colors.primary,
    },
    outline: {
      container: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: colors.primary,
      },
      label: { color: colors.primary },
      spinner: colors.primary,
    },
    ghost: {
      container: { backgroundColor: 'transparent' },
      label: { color: colors.textSecondary },
      spinner: colors.primary,
    },
    danger: {
      container: {
        backgroundColor: colors.error,
      },
      label: { color: '#FFFFFF' },
      spinner: '#FFFFFF',
    },
  };

  const sizeStyles: Record<ButtonSize, ViewStyle> = {
    sm: { paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.sm },
    md: { paddingVertical: 13, paddingHorizontal: spacing.xl, borderRadius: radius.md },
    lg: { paddingVertical: 16, paddingHorizontal: spacing.xxl, borderRadius: radius.lg },
  };

  const current = variantStyles[variant];

  return (
    <TouchableOpacity
      testID={testID}
      activeOpacity={0.82}
      disabled={isDisabled}
      onPress={onPress}
      style={[
        styles.base,
        sizeStyles[size],
        current.container,
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator size="small" color={current.spinner} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              size === 'sm' ? typography.caption : typography.bodyBold,
              current.label,
              icon ? styles.labelWithIcon : undefined,
              textStyle,
            ]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
  labelWithIcon: {
    marginLeft: spacing.sm,
  },
});
