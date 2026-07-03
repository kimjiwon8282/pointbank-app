# API 연동 위치

현재 앱은 화면 흐름 확인용으로 Pinia localStorage 상태를 사용합니다.

추후 Auth Service 연동 시 다음 파일을 추가하는 것을 권장합니다.

- `httpClient.ts`: fetch 또는 axios 공통 클라이언트
- `authApi.ts`: `/api/auth/*` 요청 함수
- `tokenStore.ts`: accessToken, refreshToken 저장 및 갱신 정책
