<template>
  <div class="stack">
    <SectionHeading kicker="Account" title="Profile" subtitle="Update name, email, and password." />
    <div class="auth-card">
      <p v-if="loadError" class="form-error" role="alert">{{ loadError }}</p>
      <p v-if="profileMessage" class="form-success" role="status">{{ profileMessage }}</p>
      <form class="stack" @submit.prevent="updateProfile">
        <input v-model="profile.name" placeholder="Name" />
        <input v-model="profile.email" type="email" placeholder="Email" />
        <button class="primary-btn" type="submit" :disabled="savingProfile">
          {{ savingProfile ? 'Saving...' : 'Save Profile' }}
        </button>
      </form>
    </div>
    <div class="auth-card">
      <form class="stack" @submit.prevent="changePassword">
        <input v-model="password.current_password" type="password" placeholder="Current Password" />
        <input v-model="password.password" type="password" placeholder="New Password" />
        <input v-model="password.password_confirmation" type="password" placeholder="Confirm New Password" />
        <button class="ghost-btn" type="submit" :disabled="savingPassword">
          {{ savingPassword ? 'Updating...' : 'Change Password' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';
import SectionHeading from '../components/SectionHeading.vue';

const auth = useAuthStore();

const profile = reactive({
  name: '',
  email: '',
});

const password = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
});
const loadError = ref('');
const profileMessage = ref('');
const savingProfile = ref(false);
const savingPassword = ref(false);

onMounted(async () => {
  try {
    const { data } = await api.get('/profile');
    profile.name = data.name;
    profile.email = data.email;
  } catch (error) {
    loadError.value = error?.response?.data?.message || 'Unable to load profile right now.';
  }
});

async function updateProfile() {
  profileMessage.value = '';
  savingProfile.value = true;
  try {
    const { data } = await api.put('/profile', profile);
    auth.user = data;
    profileMessage.value = 'Profile updated.';
  } catch (error) {
    loadError.value = error?.response?.data?.message || 'Unable to update profile right now.';
  } finally {
    savingProfile.value = false;
  }
}

async function changePassword() {
  profileMessage.value = '';
  savingPassword.value = true;
  try {
    await api.put('/profile/password', password);
    profileMessage.value = 'Password updated.';
  } catch (error) {
    loadError.value = error?.response?.data?.message || 'Unable to update password right now.';
  } finally {
    savingPassword.value = false;
  }
}
</script>
