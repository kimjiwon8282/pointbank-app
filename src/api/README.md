# API 연동 및 OpenAPI 타입 생성

API 호출은 `http.ts`의 공통 Axios 클라이언트와 서비스별 API 모듈을 사용합니다. 요청 및 응답 타입의 기준은 백엔드 OpenAPI 명세입니다.

백엔드 Gateway와 각 서비스가 실행 중인 상태에서 다음 명령으로 Swagger 명세 기반 TypeScript 타입을 생성합니다.

```bash
npm run api:types
```

명세 주소는 Gateway의 `http://localhost:8080/v3/api-docs/{service}`를 사용하며, 생성 결과는 `src/api/generated`에 서비스별로 저장됩니다.

- `auth.ts`
- `banking.ts`
- `securities.ts`
- `quote.ts`
- `aiCoach.ts`

생성 파일은 직접 수정하지 않습니다. 백엔드 API 명세가 변경되면 위 명령을 다시 실행합니다.
