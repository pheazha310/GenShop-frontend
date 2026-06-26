<template>
  <div class="page-shell">
    <SectionHeading kicker="Account" title="Profile" subtitle="Update name, email, and password." />

    <div class="page-grid">
      <aside class="panel profile-summary">
        <div class="avatar">{{ initials }}</div>
        <strong>{{ auth.user?.name || 'User' }}</strong>
        <p class="muted">{{ auth.user?.email }}</p>
        <div class="summary-pill">Signed in account</div>
      </aside>

      <div class="stack">
        <section class="panel">
          <p v-if="loadError" class="form-error" role="alert">{{ loadError }}</p>
          <p v-if="profileMessage" class="form-success" role="status">{{ profileMessage }}</p>
          <h3>Profile details</h3>
          <form class="form" @submit.prevent="updateProfile">
            <label>
              <span>Name</span>
              <input v-model="profile.name" placeholder="Name" />
            </label>
            <label>
              <span>Email</span>
              <input v-model="profile.email" type="email" placeholder="Email" />
            </label>
            <button class="primary-btn" type="submit" :disabled="savingProfile">
              {{ savingProfile ? 'Saving...' : 'Save Profile' }}
            </button>
          </form>
        </section>

        <section class="panel">
          <h3>Change password</h3>
          <form class="form" @submit.prevent="changePassword">
            <label>
              <span>Current password</span>
              <input v-model="password.current_password" type="password" placeholder="Current Password" />
            </label>
            <label>
              <span>New password</span>
              <input v-model="password.password" type="password" placeholder="New Password" />
            </label>
            <label>
              <span>Confirm new password</span>
              <input v-model="password.password_confirmation" type="password" placeholder="Confirm New Password" />
            </label>
            <button class="ghost-btn" type="submit" :disabled="savingPassword">
              {{ savingPassword ? 'Updating...' : 'Change Password' }}
            </button>
          </form>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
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

const initials = computed(() => {
  const name = auth.user?.name || 'User';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
});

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
    localStorage.setItem('shop_user', JSON.stringify(data));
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

<style scoped>
.page-shell {
  display: grid;
  gap: 20px;
}

.page-grid {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 18px;
}

.panel {
  padding: 24px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.profile-summary {
  display: grid;
  place-items: center;
  gap: 10px;
  text-align: center;
  align-self: start;
}

.avatar {
  width: 84px;
  height: 84px;
  display: grid;
  place-items: center;
  border-radius: 24px;
  background: linear-gradient(135deg, #0a3aa0, #0f8a47);
  color: #fff;
  font-size: 30px;
  font-weight: 800;
}

.summary-pill {
  padding: 8px 12px;
  border-radius: 999px;
  background: #eef3ff;
  color: #0a2e9a;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h3 {
  margin: 0 0 18px;
  color: #0a2e9a;
}

.muted {
  color: #667085;
}

.form {
  display: grid;
  gap: 14px;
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
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cfd9ea;
  background: #fff;
  outline: none;
}

input:focus {
  border-color: #0a3aa0;
  box-shadow: 0 0 0 4px rgba(10, 58, 160, 0.08);
}

.primary-btn,
.ghost-btn {
  min-height: 42px;
  border: 1px solid transparent;
  font-weight: 700;
  cursor: pointer;
}

.primary-btn {
  background: #0a3aa0;
  color: #fff;
}

.ghost-btn {
  background: #fff;
  color: #18233f;
  border-color: #d6deeb;
}

@media (max-width: 980px) {
  .page-grid {
    grid-template-columns: 1fr;
  }
}
</style>
