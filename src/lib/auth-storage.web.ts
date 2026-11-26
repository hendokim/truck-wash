// 로그인 상태를 기기에 저장하는 곳 (웹용).
// 웹은 브라우저의 localStorage 를 그대로 써요. 서버에서 화면을 미리 그릴 때는 저장소가 없어서 비워 둬요.
export const authStorage: Storage | undefined = typeof window === 'undefined' ? undefined : window.localStorage;
