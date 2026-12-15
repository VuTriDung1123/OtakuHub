import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { spacing, typography, useAppTheme } from '../theme';
import { SakuraButton } from './SakuraButton';

interface ErrorRetryViewProps {
  title?: string;
  message?: string;
  onRetry: () => void;
}

export function ErrorRetryView({
  title = 'Không thể tải dữ liệu',
  message = 'Vui lòng kiểm tra kết nối mạng hoặc thử lại sau giây lát.',
  onRetry,
}: ErrorRetryViewProps) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconBox,
          { backgroundColor: `${colors.error}18`, borderColor: `${colors.error}44` },
        ]}>
        <WifiOff size={28} color={colors.error} />
      </View>
      <Text style={[typography.h3, styles.title, { color: colors.textPrimary }]}>
        {title}
      </Text>
      <Text style={[typography.body, styles.message, { color: colors.textSecondary }]}>
        {message}
      </Text>
      <SakuraButton
        title="Thử lại"
        onPress={onRetry}
        size="sm"
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: spacing.xxl,
  },
  iconBox: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  button: {
    marginTop: spacing.lg,
  },
});
