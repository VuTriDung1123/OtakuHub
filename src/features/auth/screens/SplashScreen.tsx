import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { Sparkles } from 'lucide-react-native';
import { ScreenContainer } from '../../../components';
import { AuthStackParamList } from '../../../navigation/types';
import {
  clearStoredTokens,
  getStoredTokens,
} from '../../../services/tokenStorage';
import { userApi } from '../../../services/userApi';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, shadows, spacing, typography, useAppTheme } from '../../../theme';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Splash'>;

export function SplashScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const setAccessToken = useAuthStore(s => s.setAccessToken);
  const setSession = useAuthStore(s => s.setSession);
  const clearSession = useAuthStore(s => s.clearSession);

  useEffect(() => {
    let active = true;

    async function bootstrap() {
      try {
        const tokens = await getStoredTokens();
        if (!tokens) {
          if (active) {
            navigation.replace('Login');
          }
          return;
        }

        // Prime accessToken so Axios interceptor can authenticate or refresh automatically
        setAccessToken(tokens.accessToken);
        const me = await userApi.getMe();
        const latestTokens = (await getStoredTokens()) || tokens;
        if (active) {
          setSession(me, latestTokens.accessToken);
        }
      } catch {
        await clearStoredTokens();
        clearSession();
        if (active) {
          navigation.replace('Login');
        }
      }
    }

    bootstrap();

    return () => {
      active = false;
    };
  }, [clearSession, navigation, setAccessToken, setSession]);

  return (
    <ScreenContainer style={styles.container}>
      <View
        style={[
          styles.logoCard,
          shadows.floating,
          { backgroundColor: colors.primary },
        ]}>
        <Sparkles size={44} color={colors.textOnPrimary} />
      </View>
      <Text style={[typography.h1, styles.brand, { color: colors.textPrimary }]}>
        Otaku Hub
      </Text>
      <Text style={[typography.body, { color: colors.textSecondary }]}>
        Không gian 2D Sakura của cộng đồng Anime & Gacha
      </Text>
      <ActivityIndicator
        size="small"
        color={colors.primary}
        style={styles.loader}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  logoCard: {
    width: 88,
    height: 88,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  brand: {
    marginBottom: spacing.xs,
  },
  loader: {
    marginTop: spacing.xxl,
  },
});
