# PointBank 사용자 앱 Vue 골격

PointBank 와이어프레임을 Vue 3 기반 사용자 앱 골격으로 전환한 프로젝트입니다.

## 기술 스택

- Vue 3
- TypeScript
- Vite
- Pinia
- Vue Router
- Ionic Vue
- Capacitor

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 Vite가 출력한 주소로 접속하면 됩니다.

## 구현 범위

현재 버전은 백엔드 API 연동 전 화면 흐름용 골격입니다.

- 회원가입
- Mock 휴대폰 본인확인
- 로그인 비밀번호 설정
- 첫 로그인 후 간편 비밀번호 설정
- 간편 로그인
- 홈
- 계좌 개설 흐름
- 송금 흐름
- 거래내역 화면

상태는 Pinia와 localStorage를 사용해 보존합니다. Auth Service API 연동은 추후 `src/api`와 각 View의 이벤트 핸들러에 연결하면 됩니다.

## 주요 파일 구조

```text
src
├─ App.vue
├─ main.ts
├─ router
│  └─ index.ts
├─ stores
│  └─ appStore.ts
├─ components
│  ├─ TopBar.vue
│  └─ PinInput.vue
├─ styles
│  ├─ base.css
│  ├─ components.css
│  └─ screens.css
└─ views
   ├─ LoginView.vue
   ├─ SignupView.vue
   ├─ VerifyPhoneView.vue
   ├─ SetPasswordView.vue
   ├─ SetupPinView.vue
   ├─ SimpleLoginView.vue
   ├─ HomeView.vue
   └─ ...
```
