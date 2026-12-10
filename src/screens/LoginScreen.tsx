import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { PlantIllustration } from '../components/garden/PlantIllustration';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { UserRole } from '../hooks/useAuthStore';
import { radii, useTheme } from '../theme/tokens';

function GoogleLogo() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5Z"
        fill="#4285F4"
      />
      <Path
        d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.97-3.46.97-2.66 0-4.91-1.8-5.72-4.21H2.87v2.64A10.2 10.2 0 0 0 12 22Z"
        fill="#34A853"
      />
      <Path
        d="M6.28 13.73A6.13 6.13 0 0 1 5.96 12c0-.6.11-1.18.32-1.73V7.63H2.87A10.2 10.2 0 0 0 1.8 12c0 1.65.4 3.21 1.07 4.37l3.41-2.64Z"
        fill="#FBBC05"
      />
      <Path
        d="M12 6.06c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.75 2 12 2a10.2 10.2 0 0 0-9.13 5.63l3.41 2.64c.81-2.41 3.06-4.21 5.72-4.21Z"
        fill="#EA4335"
      />
    </Svg>
  );
}

interface LoginScreenProps {
  googleLoading: boolean;
  onLogin: (email: string, password: string) => { ok: boolean; error?: string };
  onGoogleLogin: () => Promise<{ ok: boolean; error?: string }>;
  onQuickLogin: (role: UserRole) => void;
}

export function LoginScreen({
  googleLoading,
  onLogin,
  onGoogleLogin,
  onQuickLogin,
}: LoginScreenProps) {
  const { colors } = useTheme();
  const [email, setEmail] = useState('admin@mamnho.vn');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = () => {
    const res = onLogin(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Đăng nhập thất bại.');
    } else {
      setError('');
    }
  };

  const handleGooglePress = async () => {
    setError('');
    const res = await onGoogleLogin();
    if (!res.ok && res.error) {
      setError(res.error);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <PlantIllustration stage={4} scale={0.78} />
            <Text style={[styles.brand, { color: colors.sageStrong }]}>
              Mầm Nhỏ
            </Text>
            <Text style={[styles.tagline, { color: colors.muted }]}>
              Đăng nhập để chăm cây & đồng bộ bộ sưu tập hoa
            </Text>
          </View>

          {/* Google Sign-In Button */}
          <Pressable
            disabled={googleLoading}
            onPress={handleGooglePress}
            style={({ pressed }) => [
              styles.googleBtn,
              {
                borderColor: colors.line,
                opacity: googleLoading ? 0.65 : pressed ? 0.9 : 1,
              },
            ]}
          >
            {googleLoading ? (
              <ActivityIndicator size="small" color={colors.ink} />
            ) : (
              <GoogleLogo />
            )}
            <Text style={[styles.googleText, { color: colors.ink }]}>
              {googleLoading ? 'Đang kết nối Google…' : 'Tiếp tục với Google'}
            </Text>
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={[styles.dividerLine, { backgroundColor: colors.line }]} />
            <Text style={[styles.dividerText, { color: colors.muted }]}>
              hoặc dùng email
            </Text>
            <View style={[styles.dividerLine, { backgroundColor: colors.line }]} />
          </View>

          <Card style={[styles.formCard, { borderColor: colors.line }]}>
            <Text style={[styles.label, { color: colors.ink }]}>Email</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="admin@mamnho.vn"
              placeholderTextColor={colors.muted}
              style={[
                styles.input,
                {
                  borderColor: colors.line,
                  backgroundColor: colors.bg,
                  color: colors.ink,
                },
              ]}
            />

            <Text style={[styles.label, { color: colors.ink }]}>Mật khẩu</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="••••••"
              placeholderTextColor={colors.muted}
              style={[
                styles.input,
                {
                  borderColor: colors.line,
                  backgroundColor: colors.bg,
                  color: colors.ink,
                },
              ]}
            />

            {Boolean(error) && (
              <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
            )}

            <Button
              label="Đăng nhập"
              onPress={handleSubmit}
              textStyle={{ color: '#FFFFFF' }}
            />
          </Card>

          {/* Quick Role Switcher for Testing */}
          <Text style={[styles.quickTitle, { color: colors.muted }]}>
            Vào nhanh tài khoản phân quyền (Demo)
          </Text>
          <View style={styles.quickRow}>
            <Pressable
              onPress={() => onQuickLogin('admin')}
              style={[
                styles.quickBtn,
                { backgroundColor: colors.rose, borderColor: colors.roseStrong },
              ]}
            >
              <Text style={[styles.quickBtnTitle, { color: colors.ink }]}>
                Quản trị viên (Admin)
              </Text>
              <Text style={[styles.quickBtnSub, { color: colors.muted }]}>
                admin@mamnho.vn
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onQuickLogin('user')}
              style={[
                styles.quickBtn,
                { backgroundColor: colors.surface, borderColor: colors.line },
              ]}
            >
              <Text style={[styles.quickBtnTitle, { color: colors.ink }]}>
                Người chơi (User)
              </Text>
              <Text style={[styles.quickBtnSub, { color: colors.muted }]}>
                user@mamnho.vn
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  container: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    paddingHorizontal: 22,
    paddingTop: Platform.OS === 'web' ? 38 : 16,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: {
    fontSize: 28,
    fontWeight: '700',
    marginTop: -8,
  },
  tagline: {
    fontSize: 13.5,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 4,
  },
  formCard: {
    borderWidth: 1.5,
  },
  googleBtn: {
    minHeight: 52,
    borderRadius: radii.pill,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 14,
    shadowColor: '#1F2E28',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  googleText: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
    marginBottom: 5,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  error: {
    fontSize: 13,
    fontWeight: '700',
    marginTop: 8,
  },
  quickTitle: {
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 10,
    marginBottom: 8,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 10,
  },
  quickBtn: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  quickBtnTitle: {
    fontSize: 13,
    fontWeight: '700',
  },
  quickBtnSub: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
});
