import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { ENV } from '../config/env';

export const isSupabaseConfigured =
  Boolean(ENV.SUPABASE_URL) &&
  Boolean(ENV.SUPABASE_ANON_KEY) &&
  !ENV.SUPABASE_URL.includes('your-project') &&
  !ENV.SUPABASE_URL.includes('placeholder');

export const supabase = createClient(
  ENV.SUPABASE_URL || 'https://placeholder.supabase.co',
  ENV.SUPABASE_ANON_KEY || 'placeholder-key',
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: Platform.OS === 'web',
      flowType: 'pkce',
    },
  }
);
