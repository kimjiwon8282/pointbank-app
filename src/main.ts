import { createApp } from 'vue';
import { createPinia } from 'pinia';
import { IonicVue } from '@ionic/vue';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

import './styles/base.css';
import './styles/components.css';
import './styles/screens.css';

import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/authStore';
import { useAccountStore } from './stores/accountStore';
import { useSecuritiesStore } from './stores/securitiesStore';
import { useTransactionStore } from './stores/transactionStore';
import { useQuoteStore } from './stores/quoteStore';
import { useAiCoachStore } from './stores/aiCoachStore';
import { configureHttpAuth } from './api/http';

const app = createApp(App);
const pinia = createPinia();

app
  .use(pinia)
  .use(IonicVue)
  .use(router);

const authStore = useAuthStore(pinia);
const accountStore = useAccountStore(pinia);
const securitiesStore = useSecuritiesStore(pinia);
const transactionStore = useTransactionStore(pinia);
const quoteStore = useQuoteStore(pinia);
const aiCoachStore = useAiCoachStore(pinia);
authStore.initializeAuth();
configureHttpAuth({
  refreshTokens: () => authStore.refreshTokens(),
  onAuthFailure: () => {
    authStore.clearAuth();
    accountStore.clearAccount();
    securitiesStore.clearSecurities();
    transactionStore.reset();
    quoteStore.clearQuotes();
    aiCoachStore.clear();
    const loggedOutRouteName = authStore.deviceId && authStore.simpleLoginEnabled
      ? 'simpleLogin'
      : 'login';
    if (router.currentRoute.value.name !== loggedOutRouteName) {
      void router.replace({ name: loggedOutRouteName });
    }
  },
});
app.mount('#app');
