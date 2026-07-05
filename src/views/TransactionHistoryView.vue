<template>
  <section class="screen">
    <TopBar back-to="/home" />
    <div class="screen-body">
      <h1 class="page-title">거래내역</h1>

      <div v-if="accountStore.account" class="transaction-account-summary">
        <span>{{ accountStore.account.accountNumber }}</span>
        <strong>{{ accountStore.account.balance.toLocaleString() }} P</strong>
      </div>
      <div v-else-if="accountStore.loaded" class="empty-account-card">
        <h2>대표 계좌가 없습니다.</h2>
        <p>계좌를 개설한 후 거래내역을 확인할 수 있습니다.</p>
      </div>

      <template v-if="accountStore.account">
        <div class="history-filter-section">
          <strong>조회 기간</strong>
          <div class="history-filter-grid range-filter-grid">
            <button v-for="range in ranges" :key="range.value" type="button"
              :class="{ active: transactionStore.rangeType === range.value }"
              :disabled="transactionStore.loading" @click="selectRange(range.value)">
              {{ range.label }}
            </button>
          </div>

          <div v-if="transactionStore.rangeType === 'CUSTOM'" class="custom-date-filter">
            <label>시작일<input v-model="customFrom" type="date" /></label>
            <label>종료일<input v-model="customTo" type="date" /></label>
            <button class="secondary-button" type="button" :disabled="transactionStore.loading" @click="applyCustomRange">
              기간 조회
            </button>
          </div>
        </div>

        <div class="history-filter-section">
          <strong>거래 유형</strong>
          <div class="history-filter-grid type-filter-grid">
            <button v-for="type in types" :key="type.value" type="button"
              :class="{ active: transactionStore.type === type.value }"
              :disabled="transactionStore.loading" @click="selectType(type.value)">
              {{ type.label }}
            </button>
          </div>
        </div>

        <div v-if="transactionStore.errorMessage" class="history-error">
          <div class="toast">{{ transactionStore.errorMessage }}</div>
          <button class="ghost-button" type="button" :disabled="transactionStore.loading" @click="retry">
            다시 시도
          </button>
        </div>

        <div v-if="transactionStore.loading" class="history-loading">거래내역을 불러오는 중...</div>
        <div v-else-if="groupedTransactions.length" class="history-groups">
          <section v-for="group in groupedTransactions" :key="group.date" class="history-date-group">
            <h2>{{ group.label }}</h2>
            <div v-for="item in group.items" :key="item.transactionId" class="history-row">
              <div class="history-main">
                <strong>{{ item.title }}</strong>
                <span v-if="item.counterpartyAccountNumber">{{ counterpartyLabel(item) }}</span>
                <small v-if="item.transferNo">송금번호 {{ item.transferNo }}</small>
                <small>{{ timeLabel(item.createdAt) }} · 잔액 {{ item.balanceAfter.toLocaleString() }}P</small>
              </div>
              <strong :class="item.signedAmount > 0 ? 'amount-plus' : 'amount-minus'">
                {{ signedAmountLabel(item.signedAmount) }}
              </strong>
            </div>
          </section>

          <button v-if="transactionStore.hasNext" class="ghost-button history-more-button" type="button"
            :disabled="transactionStore.loadingMore" @click="loadMore">
            {{ transactionStore.loadingMore ? '불러오는 중...' : '더보기' }}
          </button>
          <p v-else class="history-end-message">마지막 거래내역입니다.</p>
        </div>
        <div v-else-if="!transactionStore.errorMessage" class="empty-history">
          <h2>조회된 거래내역이 없습니다.</h2>
          <p>기간이나 거래 유형을 변경해보세요.</p>
        </div>
      </template>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import TopBar from '@/components/TopBar.vue';
import { useAccountStore } from '@/stores/accountStore';
import { useTransactionStore } from '@/stores/transactionStore';
import type { TransactionHistoryItem, TransactionQueryType, TransactionRangeType } from '@/types/banking';

const accountStore = useAccountStore();
const transactionStore = useTransactionStore();
const customFrom = ref(transactionStore.from);
const customTo = ref(transactionStore.to);
const ranges: { value: TransactionRangeType; label: string }[] = [
  { value: '1M', label: '최근 1개월' },
  { value: '3M', label: '최근 3개월' },
  { value: '6M', label: '최근 6개월' },
  { value: 'CUSTOM', label: '직접 선택' },
];
const types: { value: TransactionQueryType; label: string }[] = [
  { value: 'ALL', label: '전체' },
  { value: 'IN', label: '입금' },
  { value: 'OUT', label: '출금' },
];

const groupedTransactions = computed(() => {
  const groups = new Map<string, TransactionHistoryItem[]>();
  for (const item of transactionStore.items) {
    const date = item.createdAt.slice(0, 10);
    const items = groups.get(date) || [];
    items.push(item);
    groups.set(date, items);
  }
  return [...groups.entries()].map(([date, items]) => ({
    date,
    label: date.replace(/-/g, '.'),
    items,
  }));
});

onMounted(async () => {
  try {
    if (!accountStore.loaded) await accountStore.fetchMyAccount();
    if (accountStore.account) await transactionStore.fetchFirstPage();
  } catch {
    // Stores expose account and transaction errors.
  }
});

async function selectRange(range: TransactionRangeType) {
  if (range === 'CUSTOM') {
    transactionStore.rangeType = 'CUSTOM';
    transactionStore.clearError();
    customFrom.value = transactionStore.from;
    customTo.value = transactionStore.to;
    return;
  }
  try { await transactionStore.setRangeType(range); } catch { /* Store exposes the error. */ }
}

async function applyCustomRange() {
  try { await transactionStore.setCustomRange(customFrom.value, customTo.value); } catch { /* Store exposes the error. */ }
}

async function selectType(type: TransactionQueryType) {
  try { await transactionStore.setType(type); } catch { /* Store exposes the error. */ }
}

async function retry() {
  try { await transactionStore.fetchFirstPage(); } catch { /* Store exposes the error. */ }
}

async function loadMore() {
  try { await transactionStore.fetchNextPage(); } catch { /* Store exposes the error. */ }
}

function signedAmountLabel(amount: number): string {
  return `${amount > 0 ? '+' : ''}${amount.toLocaleString()}P`;
}

function counterpartyLabel(item: TransactionHistoryItem): string {
  return `${item.direction === 'OUT' ? '받는 계좌' : '보낸 계좌'} ${item.counterpartyAccountNumber}`;
}

function timeLabel(createdAt: string): string {
  return createdAt.slice(11, 16);
}
</script>
