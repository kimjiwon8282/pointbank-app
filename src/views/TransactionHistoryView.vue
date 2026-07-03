<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">거래내역</h1>

      <div v-if="app.transactions.length" class="transaction-list">
        <div v-for="transaction in app.transactions" :key="transaction.id" class="transaction-row">
          <div>
            <strong>{{ transaction.counterpartyName }}</strong>
            <span>{{ transaction.description }}</span>
          </div>
          <div class="transaction-right">
            <time>{{ transaction.date }}</time>
            <strong :class="transaction.type === 'DEPOSIT' ? 'amount-plus' : 'amount-minus'">
              {{ amountLabel(transaction) }}
            </strong>
          </div>
        </div>
      </div>

      <div v-else class="empty-history">
        <h2>아직 거래내역이 없어요</h2>
        <p>송금하면 이곳에서 거래내역을 확인할 수 있어요.</p>
      </div>
    </div>

    <div class="screen-footer">
      <button class="ghost-button" type="button" @click="router.push('/home')">홈으로 가기</button>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import TopBar from '@/components/TopBar.vue';
import { useAppStore } from '@/stores/appStore';
import type { TransactionState } from '@/types/app';

const router = useRouter();
const app = useAppStore();

function amountLabel(transaction: TransactionState): string {
  const sign = transaction.type === 'DEPOSIT' ? '+' : '-';
  return `${sign}${transaction.amount.toLocaleString()}P`;
}
</script>
