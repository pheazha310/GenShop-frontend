<template>
  <div class="auth-page">
    <aside class="auth-aside auth-aside-register">
      <div class="auth-mark">GenShop</div>
      <h1>Join the store.</h1>
      <p>
        Create your account once, then keep your orders, wishlist, and checkout details ready every time you return.
      </p>
      <ul class="auth-points">
        <li>15% welcome discount on your first order</li>
        <li>Saved wishlist across devices</li>
        <li>Priority access to new arrivals</li>
      </ul>
    </aside>

    <section class="auth-card auth-card-modern">
      <SectionHeading kicker="Account" title="Register" subtitle="Create a customer account." />
      <p v-if="errorMessage" class="form-error" role="alert">{{ errorMessage }}</p>
      <form class="stack" @submit.prevent="submit">
        <label class="field-label">
          <span>Name</span>
          <input v-model="form.name" placeholder="Your name" autocomplete="name" />
        </label>
        <label class="field-label">
          <span>Email</span>
          <input v-model="form.email" type="email" placeholder="you@example.com" autocomplete="email" />
        </label>
        <label class="field-label">
          <span>Password</span>
          <input v-model="form.password" type="password" placeholder="Create a password" autocomplete="new-password" />
        </label>
        <label class="field-label">
          <span>Confirm password</span>
          <input v-model="form.password_confirmation" type="password" placeholder="Confirm your password" autocomplete="new-password" />
        </label>
        <button class="primary-btn auth-submit" type="submit" :disabled="loading">
          {{ loading ? 'Creating account...' : 'Create account' }}
        </button>
      </form>
      <p class="auth-switch">
        Already have an account?
        <RouterLink to="/login">Sign in</RouterLink>
      </p>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import SectionHeading from '../components/SectionHeading.vue';

const auth = useAuthStore();
const router = useRouter();

const form = reactive({
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
});
const errorMessage = ref('');
const loading = ref(false);

async function submit() {
  errorMessage.value = '';
  loading.value = true;
  try {
    await auth.register(form);
    await auth.logout();
    router.push({ name: 'login', query: { registered: '1' } });
  } catch (error) {
    errorMessage.value = error?.response?.data?.message || error?.response?.data?.errors?.email?.[0] || error?.response?.data?.errors?.password?.[0] || 'Unable to create account right now.';
  } finally {
    loading.value = false;
  }
}
</script>
