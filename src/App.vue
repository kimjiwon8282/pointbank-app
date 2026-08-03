<template>
  <IonApp>
    <main class="phone-shell" aria-label="PointBank mobile app">
      <div class="status-bar">
        <span>9:41</span>
        <span class="status-icons" aria-hidden="true">●●● 5G ▮</span>
      </div>
      <section class="app-root">
        <router-view />
      </section>
    </main>
  </IonApp>
</template>

<script setup lang="ts">
import { IonApp } from '@ionic/vue';
</script>
