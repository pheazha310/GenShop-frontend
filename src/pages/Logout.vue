<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="text-center space-y-4">
      <h1 class="text-2xl font-bold">Logging out...</h1>
      <p class="text-gray-500">Please wait while we log you out.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';

const router = useRouter();
const auth = useAuthStore();

onMounted(async () => {
  await auth.logout();
  router.push({ name: 'login', query: { logged_out: '1' } });
});
</script>
