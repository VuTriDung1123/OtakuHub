import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  LogOut,
  Moon,
  Server,
  ShieldCheck,
  Sun,
} from 'lucide-react-native';
import { Card, SakuraButton, ScreenContainer } from '../../../components';
import { ENV } from '../../../config/env';
import { authApi } from '../../../services/authApi';
import { socketService } from '../../../services/socketService';
import {
  clearStoredTokens,
  getStoredTokens,
} from '../../../services/tokenStorage';
import { useAuthStore } from '../../../store/useAuthStore';
import { spacing, typography, useAppTheme } from '../../../theme';

export function SettingsScreen() {
  const { colors, isDark, toggleMode } = useAppTheme();
  const navigation = useNavigation();
  const queryClient = useQueryClient();
  const user = useAuthStore(s => s.user);
  const clearSession = useAuthStore(s => s.clearSession);
  const [loggingOut, setLoggingOut] = useState(false);

  async function executeLogout() {
    setLoggingOut(true);
    try {
      const tokens = await getStoredTokens();
      await authApi.logout(tokens?.refreshToken).catch(() => {});
    } finally {
      socketService.disconnect();
      await clearStoredTokens();
      queryClient.clear();
      clearSession();
      setLoggingOut(false);
    }
  }

  function confirmLogout() {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất khỏi Otaku Hub?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: executeLogout },
    ]);
  }

  return (
    <ScreenContainer>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={[typography.h3, { color: colors.textPrimary }]}>
          Cài đặt
        </Text>
        <View style={styles.spacer} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              {isDark ? (
                <Moon size={20} color={colors.primary} />
              ) : (
                <Sun size={20} color={colors.primary} />
              )}
              <View style={styles.rowText}>
                <Text style={[typography.subtitle, { color: colors.textPrimary }]}>
                  Chế độ Yami Kawaii (Tối)
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {isDark ? 'Tím than đậm + hồng neon' : 'Sakura Pastel sáng'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleMode}
              trackColor={{ false: colors.border, true: colors.primaryLight }}
              thumbColor={isDark ? colors.primary : '#FFFFFF'}
            />
          </View>
        </Card>

        <Card style={styles.card}>
          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <ShieldCheck size={20} color={colors.success} />
              <View style={styles.rowText}>
                <Text style={[typography.subtitle, { color: colors.textPrimary }]}>
                  Tài khoản & Bảo mật
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {user?.email} • Token lưu mã hóa trong Keychain
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[styles.divider, { backgroundColor: colors.border }]}
          />

          <View style={styles.row}>
            <View style={styles.rowLeft}>
              <Server size={20} color={colors.primary} />
              <View style={styles.rowText}>
                <Text style={[typography.subtitle, { color: colors.textPrimary }]}>
                  Máy chủ API
                </Text>
                <Text
                  style={[typography.caption, { color: colors.textSecondary }]}
                  numberOfLines={1}>
                  {ENV.API_BASE_URL}
                </Text>
              </View>
            </View>
          </View>
        </Card>

        <SakuraButton
          title="Đăng xuất"
          variant="danger"
          size="lg"
          loading={loggingOut}
          icon={<LogOut size={18} color="#FFFFFF" />}
          onPress={confirmLogout}
          style={styles.logoutBtn}
        />
      </ScrollView>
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
  },
  spacer: { width: 22 },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rowText: {
    marginLeft: spacing.md,
    flex: 1,
  },
  divider: {
    height: 1,
  },
  logoutBtn: {
    marginTop: spacing.md,
  },
});
