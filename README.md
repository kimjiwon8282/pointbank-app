# PointBank App

PointBank 백엔드 API와 연동되는 Vue 3 기반 모바일 웹 애플리케이션입니다. Auth, Banking, Securities, Quote, AI Coach의 공개 API를 Gateway를 통해 호출합니다.

## 기술 스택

- Vue 3, TypeScript, Vite
- Pinia, Vue Router, Axios
- Ionic Vue, Capacitor
- OpenAPI TypeScript

## 실행 준비

백엔드 Gateway와 관련 서비스가 먼저 실행되어야 합니다. 개발 서버는 `/api` 요청을 `http://localhost:8080`으로 프록시합니다.

```bash
npm install
npm run dev
```

환경변수 기본값은 `.env.example`을 참고합니다.

```env
VITE_API_BASE_URL=/api
VITE_ENABLE_DEV_DEPOSIT=true
```

프로덕션 빌드와 타입 검사는 다음 명령으로 실행합니다.

```bash
npm run build
```

## OpenAPI 타입 생성

Gateway와 전체 백엔드 서비스가 실행 중일 때 다음 명령을 실행합니다.

```bash
npm run api:types
```

다음 Swagger 문서에서 서비스별 타입을 생성합니다.

| 서비스 | Swagger 명세 | 생성 파일 |
|---|---|---|
| Auth | `/v3/api-docs/auth` | `src/api/generated/auth.ts` |
| Banking | `/v3/api-docs/banking` | `src/api/generated/banking.ts` |
| Securities | `/v3/api-docs/securities` | `src/api/generated/securities.ts` |
| Quote | `/v3/api-docs/quote` | `src/api/generated/quote.ts` |
| AI Coach | `/v3/api-docs/ai-coach` | `src/api/generated/aiCoach.ts` |

생성 파일은 직접 수정하지 않습니다. 백엔드 명세가 변경되면 `npm run api:types`를 다시 실행하고 `npm run build`로 계약 변경을 확인합니다.

## API 연동 현황

내부 서비스 API와 Ledger API는 프론트엔드에서 호출하지 않습니다.

| 영역 | 연동 기능 | API 모듈 |
|---|---|---|
| Auth | 휴대폰 인증, 회원가입, 로그인, 내 정보, 간편 비밀번호, 간편 로그인, 토큰 재발급, 로그아웃 | `src/api/authApi.ts` |
| Banking | 회원 확인, 계좌 개설·조회·충전, 송금, 거래내역, 증권 예수금 조회·충전 | `src/api/bankingApi.ts`, `src/api/securitiesApi.ts` |
| Securities | 증권계좌, 상품, 매수·매도, 주문, 체결, 보유상품, 실현손익 | `src/api/securitiesApi.ts` |
| Quote | 단일 및 복수 종목 최신 시세 | `src/api/quoteApi.ts` |
| AI Coach | 투자 이해도 진단, 최근 결과, 보유종목 브리핑, 질의응답 | `src/api/aiCoachApi.ts` |

공개 Swagger 기준 34개 경로가 모두 API 모듈에 정의되어 있습니다. `/api/banking/me`는 Gateway 회원 헤더 전달 확인용으로 정의되어 있으며 현재 사용자 화면에서는 직접 호출하지 않습니다.

## 주요 사용자 흐름

- 휴대폰 인증과 회원가입
- 일반 로그인, 토큰 자동 재발급, 간편 로그인
- 대표계좌 개설, 개발용 포인트 충전, 송금, 거래내역
- 증권계좌 개설과 예수금 충전
- 종목 검색, 현재가 조회, 매수·매도
- 주문·체결 내역, 보유자산 평가, 실현손익
- 투자 이해도 진단과 보유종목 AI 코치

계좌 개설의 신분증 확인과 휴대폰 인증번호 `123456` 안내는 로컬 개발 흐름을 위한 Mock UI입니다. 실제 인증 서비스로 전환할 때 해당 화면을 교체해야 합니다.

## 프론트 구조

```text
src/
├─ api/          # Axios 클라이언트, 서비스별 호출 함수, 생성 OpenAPI 타입
├─ components/   # 공통 입력 및 Ionic 모달
├─ router/       # 화면 라우트와 인증 가드
├─ stores/       # Auth, 계좌, 거래, 증권, 시세, AI 상태
├─ types/        # 생성 스키마를 사용하는 애플리케이션 타입
├─ views/        # 사용자 화면
└─ styles/       # 공통 및 화면 스타일
```

## 인증 및 요청 정책

- Access Token과 Refresh Token은 현재 `localStorage`에 저장됩니다.
- Axios 인터셉터가 Bearer Token을 자동으로 추가합니다.
- 401 응답 시 Refresh Token으로 한 번만 재발급하고 원 요청을 재시도합니다.
- 증권 예수금 충전과 매수·매도 주문에는 `Idempotency-Key`를 사용합니다.
- Capacitor 네이티브 배포 전에는 토큰 저장소를 OS 보안 저장소로 교체하는 것을 권장합니다.

## 외부 연동 참고

- 시세 화면에는 Quote Service에 적재된 최신 시세가 필요합니다.
- AI 브리핑과 채팅에는 OpenDART 자료, RAG 인덱스 및 Gemini 설정이 필요합니다.
- 증권계좌 개설 직후 예수금 계좌 생성은 비동기로 처리될 수 있으므로 잠시 후 새로고침이 필요할 수 있습니다.
