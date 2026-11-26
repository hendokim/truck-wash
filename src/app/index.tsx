// 첫 화면 (임시). 2단계에서 지도 화면으로 바꿔요.
import { StyleSheet, Text, View } from 'react-native';

import { supabase } from '@/lib/supabase';
import { TON_CLASSES, TON_CLASS_LABEL } from '@/types/wash';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>화물차 세차장 지도</Text>
      <Text style={styles.body}>톤급: {TON_CLASSES.map((t) => TON_CLASS_LABEL[t]).join(' · ')}</Text>
      <Text style={styles.body}>서버 연결: {supabase ? '설정됨' : '.env 를 채워 주세요'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 26, fontWeight: '700' },
  body: { fontSize: 18, textAlign: 'center' },
});
