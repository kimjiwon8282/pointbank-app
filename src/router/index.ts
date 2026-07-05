import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { AUTH_STORAGE_KEYS } from '@/stores/storageKeys';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean;
  }
}

function hasSimpleLoginCredentials(): boolean {
  return Boolean(localStorage.getItem(AUTH_STORAGE_KEYS.deviceId))
    && localStorage.getItem(AUTH_STORAGE_KEYS.simpleLoginEnabled) === 'true';
}

function loggedOutEntryRoute() {
  return hasSimpleLoginCredentials() ? { name: 'simpleLogin' } : { name: 'login' };
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: () => {
        if (localStorage.getItem(AUTH_STORAGE_KEYS.accessToken)) return { name: 'home' };
        return loggedOutEntryRoute();
      },
    },
    { path: '/login', name: 'login', component: () => import('@/views/LoginView.vue') },
    { path: '/signup', name: 'signup', component: () => import('@/views/SignupView.vue') },
    { path: '/verify-phone', name: 'verifyPhone', component: () => import('@/views/VerifyPhoneView.vue') },
    { path: '/set-password', name: 'setPassword', component: () => import('@/views/SetPasswordView.vue') },
    { path: '/setup-pin', name: 'setupPin', component: () => import('@/views/SetupPinView.vue'), meta: { requiresAuth: true } },
    { path: '/simple-login', name: 'simpleLogin', component: () => import('@/views/SimpleLoginView.vue') },
    { path: '/home', name: 'home', component: () => import('@/views/HomeView.vue'), meta: { requiresAuth: true } },
    { path: '/account/intro', name: 'accountIntro', component: () => import('@/views/AccountIntroView.vue') },
    { path: '/account/terms', name: 'accountTerms', component: () => import('@/views/AccountTermsView.vue') },
    { path: '/account/id-check', name: 'mockIdCheck', component: () => import('@/views/MockIdCheckView.vue') },
    { path: '/account/password', name: 'setAccountPassword', component: () => import('@/views/SetAccountPasswordView.vue') },
    { path: '/account/complete', name: 'accountComplete', component: () => import('@/views/AccountCompleteView.vue') },
    { path: '/transfer/recipient', name: 'transferRecipient', component: () => import('@/views/TransferRecipientView.vue') },
    { path: '/transfer/amount', name: 'transferAmount', component: () => import('@/views/TransferAmountView.vue') },
    { path: '/transfer/confirm', name: 'transferConfirm', component: () => import('@/views/TransferConfirmView.vue') },
    { path: '/transfer/password', name: 'transferPassword', component: () => import('@/views/TransferPasswordView.vue') },
    { path: '/transfer/result', name: 'transferResult', component: () => import('@/views/TransferResultView.vue') },
    { path: '/transactions', name: 'transactionHistory', component: () => import('@/views/TransactionHistoryView.vue'), meta: { requiresAuth: true } },
  ],
});

router.beforeEach((to) => {
  const authStore = useAuthStore();
  if (!authStore.initialized) {
    authStore.initializeAuth();
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return loggedOutEntryRoute();
  }

  if ((to.name === 'login' || to.name === 'simpleLogin' || to.name === 'signup') && authStore.isAuthenticated) {
    return { name: 'home' };
  }

  // `mode=other` lets a user intentionally bypass simple login and use another account.
  if (to.name === 'login' && to.query.mode !== 'other' && hasSimpleLoginCredentials()) {
    return { name: 'simpleLogin' };
  }

  if (to.name === 'simpleLogin' && !hasSimpleLoginCredentials()) {
    return { name: 'login' };
  }

  if (to.name === 'home' && authStore.needsSimplePasswordSetup) {
    return { name: 'setupPin' };
  }

  if (to.name === 'setupPin' && authStore.member?.simplePasswordSet) {
    return { name: 'home' };
  }
});

export default router;
