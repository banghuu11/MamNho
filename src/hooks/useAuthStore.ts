import AsyncStorage from '@react-native-async-storage/async-storage';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { isSupabaseConfigured, supabase } from '../services/supabase';

WebBrowser.maybeCompleteAuthSession();

export type UserRole = 'user' | 'admin';

export interface AdminPermissions {
  manageFlowers: boolean;
  manageItems: boolean;
  manageClaims: boolean;
  useDemoTools: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  avatarUrl?: string;
  provider?: 'email' | 'google';
  role: UserRole;
  permissions: AdminPermissions;
}

const STORAGE_KEY = '@mamnho/auth_session_v1';

const FULL_ADMIN_PERMS: AdminPermissions = {
  manageFlowers: true,
  manageItems: true,
  manageClaims: true,
  useDemoTools: true,
};

const USER_PERMS: AdminPermissions = {
  manageFlowers: false,
  manageItems: false,
  manageClaims: false,
  useDemoTools: false,
};

const ADMIN_EMAIL_ALLOWLIST = String(
  process.env.EXPO_PUBLIC_ADMIN_EMAILS ?? 'admin@mamnho.vn'
)
  .split(',')
  .map((e: string) => e.trim().toLowerCase())
  .filter(Boolean);

const DEMO_ACCOUNTS: {
  email: string;
  password: string;
  user: AuthUser;
}[] = [
  {
    email: 'admin@mamnho.vn',
    password: 'admin123',
    user: {
      id: 'admin-001',
      email: 'admin@mamnho.vn',
      displayName: 'Quản trị viên',
      provider: 'email',
      role: 'admin',
      permissions: FULL_ADMIN_PERMS,
    },
  },
  {
    email: 'user@mamnho.vn',
    password: '123456',
    user: {
      id: 'user-001',
      email: 'user@mamnho.vn',
      displayName: 'Người trồng cây',
      provider: 'email',
      role: 'user',
      permissions: USER_PERMS,
    },
  },
];

async function hydrateSupabaseUser(supaUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
}): Promise<AuthUser> {
  const email = (supaUser.email ?? '').toLowerCase();
  const displayName =
    String(
      supaUser.user_metadata?.full_name ??
        supaUser.user_metadata?.name ??
        email.split('@')[0] ??
        'Người chơi'
    );
  const avatarUrl =
    typeof supaUser.user_metadata?.avatar_url === 'string'
      ? supaUser.user_metadata.avatar_url
      : undefined;
  const provider =
    supaUser.app_metadata?.provider === 'google' ? 'google' : 'email';

  let role: UserRole = ADMIN_EMAIL_ALLOWLIST.includes(email) ? 'admin' : 'user';
  let permissions: AdminPermissions =
    role === 'admin' ? FULL_ADMIN_PERMS : USER_PERMS;

  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, permissions, display_name')
      .eq('id', supaUser.id)
      .maybeSingle();

    if (profile) {
      if (profile.role === 'admin') {
        role = 'admin';
        permissions = {
          ...FULL_ADMIN_PERMS,
          ...(profile.permissions as Partial<AdminPermissions>),
        };
      }
    }
  } catch {
    // fallback to allowlist if profiles table is not migrated yet
  }

  return {
    id: supaUser.id,
    email,
    displayName,
    avatarUrl,
    provider,
    role,
    permissions,
  };
}

export function useAuthStore() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleLoading, setGoogleLoading] = useState(false);

  const persist = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser);
    if (nextUser) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser)).catch(() => {});
    } else {
      AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
    }
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      try {
        if (isSupabaseConfigured) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user && active) {
            const hydrated = await hydrateSupabaseUser(data.session.user);
            if (active) persist(hydrated);
            return;
          }
        }
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          setUser(JSON.parse(raw) as AuthUser);
        }
      } catch {
        // ignore
      } finally {
        if (active) setLoading(false);
      }
    };

    init();

    if (!isSupabaseConfigured) {
      return () => {
        active = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!active) return;
        if (session?.user) {
          const hydrated = await hydrateSupabaseUser(session.user);
          if (active) persist(hydrated);
        }
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [persist]);

  const login = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const normalized = email.trim().toLowerCase();
      if (!normalized || !password.trim()) {
        return { ok: false, error: 'Vui lòng nhập đầy đủ email và mật khẩu.' };
      }

      const matched = DEMO_ACCOUNTS.find((acc) => acc.email === normalized);
      if (matched) {
        if (matched.password !== password) {
          return { ok: false, error: 'Mật khẩu chưa đúng.' };
        }
        persist(matched.user);
        return { ok: true };
      }

      if (!normalized.includes('@')) {
        return { ok: false, error: 'Email không hợp lệ.' };
      }

      const isAdminEmail =
        normalized.startsWith('admin') ||
        ADMIN_EMAIL_ALLOWLIST.includes(normalized);
      const created: AuthUser = {
        id: `u-${Date.now()}`,
        email: normalized,
        displayName: normalized.split('@')[0],
        provider: 'email',
        role: isAdminEmail ? 'admin' : 'user',
        permissions: isAdminEmail ? FULL_ADMIN_PERMS : USER_PERMS,
      };
      persist(created);
      return { ok: true };
    },
    [persist]
  );

  const loginWithGoogle = useCallback(async (): Promise<{
    ok: boolean;
    error?: string;
  }> => {
    setGoogleLoading(true);
    try {
      if (!isSupabaseConfigured) {
        return {
          ok: false,
          error:
            'Chưa cấu hình .env Supabase để chạy Google OAuth thật. Hãy điền EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY và bật Google Provider trong Supabase.',
        };
      }

      const redirectTo =
        Platform.OS === 'web'
          ? typeof window !== 'undefined'
            ? window.location.origin
            : undefined
          : makeRedirectUri({
              scheme: 'mamnho',
              path: 'auth/callback',
            });

      if (Platform.OS === 'web') {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        });
        if (error) return { ok: false, error: error.message };
        return { ok: true };
      }

      // iOS / Android native browser OAuth flow
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          skipBrowserRedirect: true,
        },
      });
      if (error || !data?.url) {
        return { ok: false, error: error?.message ?? 'Không mở được Google.' };
      }

      const result = await WebBrowser.openAuthSessionAsync(
        data.url,
        redirectTo ?? 'mamnho://auth/callback'
      );

      if (result.type !== 'success' || !result.url) {
        return { ok: false, error: 'Bạn đã hủy đăng nhập Google.' };
      }

      const parsed = new URL(result.url);
      const code = parsed.searchParams.get('code');
      if (code) {
        const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
        if (exErr) return { ok: false, error: exErr.message };
        return { ok: true };
      }

      const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');
      if (accessToken && refreshToken) {
        const { error: setErr } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
        if (setErr) return { ok: false, error: setErr.message };
        return { ok: true };
      }

      return { ok: false, error: 'Không nhận được phiên đăng nhập từ Google.' };
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Lỗi đăng nhập Google.';
      return { ok: false, error: msg };
    } finally {
      setGoogleLoading(false);
    }
  }, []);

  const quickLogin = useCallback(
    (role: UserRole) => {
      const found = DEMO_ACCOUNTS.find((a) => a.user.role === role);
      if (found) persist(found.user);
    },
    [persist]
  );

  const toggleAdminPermission = useCallback(
    (key: keyof AdminPermissions) => {
      if (!user || user.role !== 'admin') return;
      const updated: AuthUser = {
        ...user,
        permissions: {
          ...user.permissions,
          [key]: !user.permissions[key],
        },
      };
      persist(updated);
    },
    [persist, user]
  );

  const activateAllAdminPermissions = useCallback(() => {
    if (!user || user.role !== 'admin') return;
    persist({
      ...user,
      permissions: FULL_ADMIN_PERMS,
    });
  }, [persist, user]);

  const logout = useCallback(() => {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch(() => {});
    }
    persist(null);
  }, [persist]);

  return {
    user,
    loading,
    googleLoading,
    isAdmin: user?.role === 'admin',
    login,
    loginWithGoogle,
    quickLogin,
    toggleAdminPermission,
    activateAllAdminPermissions,
    logout,
  };
}
