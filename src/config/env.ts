import { Platform } from 'react-native';

export const ENV = {
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  ONESIGNAL_APP_ID: process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID ?? '',
  ADMOB_REWARDED_ID: Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_IOS_REWARDED_ID ?? 'ca-app-pub-3940256099942544/1712485313',
    android: process.env.EXPO_PUBLIC_ADMOB_ANDROID_REWARDED_ID ?? 'ca-app-pub-3940256099942544/5224354917',
    default: '',
  }),
};
