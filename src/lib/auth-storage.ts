// 로그인 상태를 기기에 저장하는 곳 (휴대폰용).
// expo-sqlite 가 휴대폰에 localStorage 를 만들어 줘요. 웹은 auth-storage.web.ts 를 써요.
import 'expo-sqlite/localStorage/install';

export const authStorage: Storage | undefined = localStorage;
