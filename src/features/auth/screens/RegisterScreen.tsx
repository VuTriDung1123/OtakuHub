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
import { ArrowLeft, Lock, Mail, User } from 'lucide-react-native';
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
import { radius, spacing, typography, useAppTheme } from '../../../theme';
import { registerSchema } from '../../../utils/validators';

type Nav = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

export function RegisterScreen() {
  const { colors } = useAppTheme();
  const navigation = useNavigation<Nav>();
  const setSession = useAuthStore(s => s.setSession);

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    username?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    setApiError(null);
    const parsed = registerSchema.safeParse({ username, email, password });
    const nextErrors: typeof fieldErrors = {};

    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      nextErrors.username = flat.username?.[0];
      nextErrors.email = flat.email?.[0];
      nextErrors.password = flat.password?.[0];
    }

    if (password !== confirmPassword) {
      nextErrors.confirmPassword = 'Mật khẩu xác nhận không khớp';
    }

    if (Object.values(nextErrors).some(Boolean) || !parsed.success) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setLoading(true);
    try {
      const res = await authApi.register(parsed.data);
      await saveTokens({
        accessToken: res.accessToken,
        refreshToken: res.refreshToken,
      });
      setSession(res.user, res.accessToken);
    } catch (err) {
      setApiError(extractApiError(err, 'Đăng ký thất bại'));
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
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}>
            <ArrowLeft size={22} color={colors.textPrimary} />
            <Text
              style={[
                typography.bodyBold,
                styles.backLabel,
                { color: colors.textPrimary },
              ]}>
              Quay lại
            </Text>
          </TouchableOpacity>

          <Text style={[typography.h1, { color: colors.textPrimary }]}>
            Tạo tài khoản mới
          </Text>
          <Text
            style={[
              typography.body,
              styles.subtitle,
              { color: colors.textSecondary },
            ]}>
            Tham gia cộng đồng Anime, Manga & Gacha ngay hôm nay
          </Text>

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
              label="Tên hiển thị (username)"
              placeholder="sakura_trailblazer"
              autoCapitalize="none"
              autoCorrect={false}
              value={username}
              onChangeText={setUsername}
              error={fieldErrors.username}
              leftIcon={<User size={18} color={colors.primary} />}
            />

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
              label="Mật khẩu (tối thiểu 8 ký tự, gồm chữ và số)"
              placeholder="••••••••"
              isPassword
              value={password}
              onChangeText={setPassword}
              error={fieldErrors.password}
              leftIcon={<Lock size={18} color={colors.primary} />}
            />

            <SakuraInput
              label="Xác nhận mật khẩu"
              placeholder="••••••••"
              isPassword
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              error={fieldErrors.confirmPassword}
              leftIcon={<Lock size={18} color={colors.primary} />}
            />

            <SakuraButton
              title="Đăng ký tài khoản"
              onPress={handleRegister}
              loading={loading}
              size="lg"
              style={styles.submitBtn}
            />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: {
    flexGrow: 1,
    padding: spacing.xl,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  backLabel: {
    marginLeft: spacing.sm,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.xl,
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
});
