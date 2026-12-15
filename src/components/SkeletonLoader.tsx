import React, { useEffect, useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { radius, spacing, useAppTheme } from '../theme';

interface SkeletonBoxProps {
  width?: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export function SkeletonBox({
  width = '100%',
  height,
  borderRadius = radius.sm,
  style,
}: SkeletonBoxProps) {
  const { colors } = useAppTheme();
  const pulse = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [pulse]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.skeletonBase,
          opacity: pulse,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCardList({ count = 3 }: { count?: number }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, idx) => (
        <View
          key={idx}
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}>
          <View style={styles.row}>
            <SkeletonBox width={40} height={40} borderRadius={20} />
            <View style={styles.meta}>
              <SkeletonBox width="45%" height={14} />
              <SkeletonBox width="28%" height={10} style={styles.mt6} />
            </View>
          </View>
          <SkeletonBox width="100%" height={14} style={styles.mt12} />
          <SkeletonBox width="82%" height={14} style={styles.mt8} />
          <SkeletonBox
            width="100%"
            height={140}
            borderRadius={radius.md}
            style={styles.mt12}
          />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meta: {
    flex: 1,
    marginLeft: spacing.md,
  },
  mt6: { marginTop: 6 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
});
