// 첫 화면 (임시). 2단계에서 지도 화면으로 바꿔요.
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { supabase } from '@/lib/supabase';
import { TON_CLASSES, TON_CLASS_LABEL } from '@/types/wash';

export default function Index() {
  const [server, setServer] = useState(supabase ? '확인 중…' : '.env 를 채워 주세요');

  // 서버에 실제로 물어봐서 연결을 확인해요.
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('washes')
      .select('id', { count: 'exact', head: true })
      .then(({ count, error }) => setServer(error ? `연결 실패: ${error.message}` : `연결됨 · 세차장 ${count ?? 0}곳`));
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>화물차 세차장 지도</Text>
      <Text style={styles.body}>톤급: {TON_CLASSES.map((t) => TON_CLASS_LABEL[t]).join(' · ')}</Text>
      <Text style={styles.body}>서버: {server}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 26, fontWeight: '700' },
  body: { fontSize: 18, textAlign: 'center' },
});
