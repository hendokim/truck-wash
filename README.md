# 화물차 세차장 지도 (가칭)

내 차 톤급에 맞는 세차장을 지도에서 찾고, 세차권까지 살 수 있는 앱이에요.

## 처음 실행하기

```bash
npm install
cp .env.example .env   # 값 채우기
npm start
```

## 자주 쓰는 명령

| 명령 | 하는 일 |
|---|---|
| `npm start` | 개발 서버 시작 (Expo Go 또는 개발 빌드로 열기) |
| `npm run check` | lint + 타입 검사 |
| `npx expo install <패키지>` | SDK에 맞는 버전으로 패키지 추가 |

## 폴더 구성

```
src/app/          화면 (Expo Router: 파일 하나 = 화면 하나)
src/components/   화면에서 쓰는 부품
src/lib/          서버 연결, 계산 등 화면이 아닌 코드
src/types/        세차장·톤급 같은 데이터 모양 정의
supabase/         DB 변경 SQL (번호 순서대로 실행)
docs/             기획(PRD), 데이터 항목, 단계 계획, 결정 기록
```

자세한 계획은 [docs/roadmap.md](docs/roadmap.md) 를 보세요.
