<template>
  <div class="admin-auth">
    <section class="admin-auth-card">
      <div class="auth-badge">Admin Access</div>
      <h1>Sign in to GenShop Admin</h1>
      <p>Use an admin account to open the management dashboard.</p>

      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

      <form class="form" @submit.prevent="submit">
        <label>
          <span>Email</span>
          <input v-model="form.email" type="email" placeholder="admin@example.com" autocomplete="email" />
        </label>
        <label>
          <span>Password</span>
          <input v-model="form.password" type="password" placeholder="Password" autocomplete="current-password" />
        </label>
        <button class="primary-btn" type="submit" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Open Dashboard' }}
        </button>
      </form>

      <RouterLink class="back-link" to="/">Back to storefront</RouterLink>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({
  email: '',
  password: '',
});

const errorMessage = ref('');
const loading = ref(false);

async function submit() {
  errorMessage.value = '';
  loading.value = true;

  try {
    const data = await auth.login(form);
    if (!data?.user?.is_admin) {
      await auth.logout();
      errorMessage.value = 'Access denied. Admin privileges required.';
      return;
    }

    router.push('/admin/dashboard');
  } catch (error) {
    errorMessage.value = error?.response?.data?.message || error?.response?.data?.errors?.email?.[0] || 'Unable to sign in right now.';
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.admin-auth {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(37, 99, 235, 0.14), transparent 28%),
    radial-gradient(circle at bottom right, rgba(15, 138, 71, 0.08), transparent 25%);
}

.admin-auth-card {
  width: min(520px, 100%);
  padding: 36px;
  border: 1px solid #d7e1f0;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 24px 60px rgba(16, 31, 72, 0.12);
}

.auth-badge {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(15, 138, 71, 0.12);
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

h1 {
  margin: 16px 0 8px;
  font-size: 32px;
  line-height: 1.05;
  color: #0a2e9a;
}

p {
  margin: 0;
  color: #5f687e;
  line-height: 1.5;
}

.error {
  margin-top: 16px;
  padding: 12px 14px;
  border: 1px solid rgba(239, 68, 68, 0.2);
  background: rgba(239, 68, 68, 0.08);
  color: #b91c1c;
}

.form {
  display: grid;
  gap: 14px;
  margin-top: 18px;
}

label {
  display: grid;
  gap: 6px;
}

label span {
  font-size: 13px;
  font-weight: 700;
  color: #31415f;
}

input {
  min-height: 46px;
  padding: 0 14px;
  border: 1px solid #cfd9ea;
  outline: none;
}

input:focus {
  border-color: #0a3aa0;
  box-shadow: 0 0 0 4px rgba(10, 58, 160, 0.08);
}

.primary-btn {
  margin-top: 6px;
  min-height: 46px;
  border: 0;
  background: #0a3aa0;
  color: #fff;
  font-weight: 800;
  cursor: pointer;
}

.back-link {
  display: inline-flex;
  margin-top: 18px;
  color: #0a3aa0;
  font-weight: 700;
}

@media (max-width: 640px) {
  .admin-auth-card {
    padding: 24px;
  }

  h1 {
    font-size: 26px;
  }
}
</style>
