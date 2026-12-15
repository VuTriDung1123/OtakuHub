import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Lock, Mail, Sparkles } from 'lucide-react-native';
import {
  Card,
  SakuraButton,
  SakuraInput,
  ScreenContainer,
} from '../../../components';
import { AuthStackParamList } from '../../../navigation/types';
import { authApi } from '../../../services/authApi';
import { extractApiError } from '../../../services/axiosClient';
import { saveTokens } from '../../../services/tokenStorage';
import { useAuthStore } from '../../../store/useAuthStore';
import { radius, shadows, spacing, typography, useAppTheme } from '../../../theme';
import { loginSchema } from '../../../utils/validators';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

export function LoginScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const setSession = useAuthStore(s => s.setSession);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    setApiError(null);
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        email: flat.email?.[0],
        password: flat.password?.[0],
      });
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const res = await authApi.login(parsed.data);
      await saveTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      setSession(res.user, res.accessToken);
    } catch (err) {
      setApiError(extractApiError(err, 'Đăng nhập thất bại'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled">
          <View style={styles.hero}>
            <View
              style={[
                styles.badgeIcon,
                shadows.floating,
                { backgroundColor: colors.primary },
              ]}>
              <Sparkles size={34} color={colors.textOnPrimary} />
            </View>
            <Text style={[typography.h1, { color: colors.textPrimary }]}>
              Chào mừng trở lại
            </Text>
            <Text
              style={[
                typography.body,
                styles.heroSub,
                { color: colors.textSecondary },
              ]}>
              Đăng nhập Otaku Hub để kết nối cộng đồng 2D
            </Text>
          </View>

          <Card style={styles.formCard}>
            {apiError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: `${colors.error}16`,
                    borderColor: `${colors.error}44`,
                  },
                ]}>
                <Text style={[typography.caption, { color: colors.error }]}>
                  {apiError}
                </Text>
              </View>
            ) : null}

            <SakuraInput
              label="Email"
              placeholder="senpai@otakuhub.vn"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              error={fieldErrors.email}
              leftIcon={<Mail size={18} color={colors.primary} />}
            />

            <SakuraInput
              label="Mật khẩu"
              placeholder="••••••••"
              isPassword
              value={password}
              onChangeText={setPassword}
              error={fieldErrors.password}
              leftIcon={<Lock size={18} color={colors.primary} />}
            />

            <SakuraButton
              title="Đăng nhập"
              onPress={handleLogin}
              loading={loading}
              size="lg"
              style={styles.submitBtn}
            />
          </Card>

          <View style={styles.footerRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>
              Chưa có tài khoản?{' '}
            </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[typography.bodyBold, { color: colors.primary }]}>
                Đăng ký ngay
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    marginBottom: spacing.xxl,
  },
  badgeIcon: {
    width: 68,
    height: 68,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  heroSub: {
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  formCard: {
    padding: spacing.xl,
  },
  errorBanner: {
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
});
