<template>
  <div class="app-shell">
    <AppNavbar v-if="showSiteNav" />
    <main class="app-main">
      <router-view />
    </main>
    <TransitionGroup name="toast" tag="div" class="toast-stack" aria-live="polite" aria-atomic="true">
      <div v-for="toast in ui.toasts" :key="toast.id" class="toast" :class="toast.type">
        <span class="toast-dot"></span>
        <span class="toast-message">{{ toast.message }}</span>
        <button class="toast-close" type="button" aria-label="Dismiss notification" @click="ui.dismiss(toast.id)">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import AppNavbar from './components/AppNavbar.vue';
import { useUiStore } from './stores/ui';

const route = useRoute();
const showSiteNav = computed(() => !route.meta.hideNavbar);
const ui = useUiStore();
</script>

<style>
.toast-stack {
  position: fixed;
  right: 18px;
  bottom: 18px;
  z-index: 80;
  display: grid;
  gap: 10px;
  width: min(360px, calc(100vw - 24px));
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(13, 18, 28, 0.94);
  color: #fff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.toast.success {
  background: rgba(16, 79, 50, 0.96);
}

.toast.error {
  background: rgba(127, 29, 29, 0.96);
}

.toast.info {
  background: rgba(20, 45, 92, 0.96);
}

.toast-dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  margin-top: 5px;
  background: #7df3b9;
  box-shadow: 0 0 0 5px rgba(125, 243, 185, 0.16);
}

.toast.error .toast-dot {
  background: #fca5a5;
  box-shadow: 0 0 0 5px rgba(252, 165, 165, 0.14);
}

.toast.info .toast-dot {
  background: #93c5fd;
  box-shadow: 0 0 0 5px rgba(147, 197, 253, 0.14);
}

.toast-message {
  flex: 1;
  padding-top: 1px;
  font-size: 14px;
  line-height: 1.4;
}

.toast-close {
  display: inline-grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  color: inherit;
  cursor: pointer;
}

.toast-close .material-symbols-outlined {
  font-size: 16px;
}

.toast-enter-active,
.toast-leave-active {
  transition: transform 0.18s ease, opacity 0.18s ease;
}

.toast-enter-from,
.toast-leave-to {
  transform: translateY(8px);
  opacity: 0;
}

@media (max-width: 640px) {
  .toast-stack {
    right: 12px;
    left: 12px;
    width: auto;
  }
}
</style>
