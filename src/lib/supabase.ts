// Supabase(서버) 연결. eatta 의 supabase.js 를 TypeScript 로 옮긴 거예요.
// .env 의 EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY 를 써요.
// Publishable key 는 앱에 들어가도 되는 공개용 키예요. 데이터는 서버의 보안 규칙(supabase/migrations)이 지켜요.
import 'expo-sqlite/localStorage/install'; // 로그인 상태를 기기에 저장하는 localStorage 를 준비해요.
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_PUBLISHABLE_KEY = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        auth: {
          storage: localStorage, // 앱을 껐다 켜도 로그인이 유지돼요.
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false, // 모바일은 주소창이 없어서 꺼요.
          flowType: 'pkce',
        },
      })
    : null;

// 앱이 화면에 있을 때만 로그인 연장을 확인해요.
if (supabase) {
  const client = supabase;
  AppState.addEventListener('change', (state) => {
    if (state === 'active') client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}
