<template>
  <div class="auth-page">
    <aside class="auth-aside">
      <div class="auth-mark">GenShop</div>
      <h1>Welcome back.</h1>
      <p>
        Sign in to continue shopping, manage your cart, and keep your saved items and orders in one place.
      </p>
      <ul class="auth-points">
        <li>Fast checkout with saved shipping details</li>
        <li>Wishlist and cart synced to your account</li>
        <li>Track orders and revisit product history</li>
      </ul>
    </aside>

    <section class="auth-card auth-card-modern">
      <SectionHeading kicker="Account" title="Login" subtitle="Use your customer account to access private pages." />
      <p v-if="successMessage" class="form-success" role="status">{{ successMessage }}</p>
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <form class="stack" @submit.prevent="submit">
        <label class="field-label">
          <span>Email</span>
          <input v-model="form.email" type="email" placeholder="you@example.com" autocomplete="email" />
        </label>
        <label class="field-label">
          <span>Password</span>
          <input v-model="form.password" type="password" placeholder="Your password" autocomplete="current-password" />
        </label>
        <button class="primary-btn auth-submit" type="submit" :disabled="loading">
          {{ loading ? 'Signing in...' : 'Login' }}
        </button>
      </form>
      <p class="auth-switch">
        New here?
        <RouterLink to="/register">Create an account</RouterLink>
      </p>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import SectionHeading from '../components/SectionHeading.vue';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const form = reactive({
  email: '',
  password: '',
});
const successMessage = ref(
  route.query.registered ? 'Account created. Please sign in.' : route.query.logged_out ? 'You have been signed out.' : '',
);
const errorMessage = ref('');
const loading = ref(false);

async function submit() {
  errorMessage.value = '';
  loading.value = true;
  try {
    await auth.login(form);
    if (auth.user?.is_admin) {
      router.push(route.query.redirect || '/admin/dashboard');
      return;
    }

    router.push(route.query.redirect || '/');
  } catch (error) {
    errorMessage.value = error?.response?.data?.message || error?.response?.data?.errors?.email?.[0] || 'Unable to sign in right now.';
  } finally {
    loading.value = false;
  }
}
</script>
