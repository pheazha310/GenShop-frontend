<template>
  <div class="admin-logout">
    <div class="panel">
      <p class="eyebrow">Logout Confirmation</p>
      <h1>Sign out of GenShop Admin?</h1>
      <p>You are being signed out and returned to the admin login screen.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const router = useRouter();

onMounted(async () => {
  await auth.logout();
  router.replace('/admin/login');
});
</script>

<style scoped>
.admin-logout {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
}

.panel {
  width: min(640px, 100%);
  padding: 36px;
  border: 1px solid #d7e1f0;
  background: rgba(255, 255, 255, 0.95);
  box-shadow: 0 24px 60px rgba(16, 31, 72, 0.12);
}

.eyebrow {
  margin: 0 0 14px;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0 0 10px;
  font-size: 32px;
  line-height: 1.05;
  color: #0a2e9a;
}

p {
  margin: 0;
  color: #5f687e;
}
</style>
