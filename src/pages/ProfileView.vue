<template>
  <div class="profile-layout">
    <SectionHeading kicker="Account" title="Profile" subtitle="Update name, email, and password." />

    <div class="profile-grid">
      <aside class="profile-card">
        <div class="profile-card-glow" aria-hidden="true" />
        <div class="profile-avatar">
          <span class="avatar-text">{{ initials }}</span>
          <span class="avatar-ring" aria-hidden="true" />
        </div>
        <strong class="profile-name">{{ auth.user?.name || 'User' }}</strong>
        <p class="profile-email">{{ auth.user?.email }}</p>
        <span class="profile-badge">
          <span class="profile-badge-dot" aria-hidden="true" />
          Signed in account
        </span>
      </aside>

      <div class="profile-stack">
        <section class="profile-panel">
          <div class="panel-header">
            <div>
              <h3>Profile details</h3>
              <p class="panel-subtitle">Update your personal information.</p>
            </div>
          </div>
          <p v-if="loadError" class="form-error" role="alert">{{ loadError }}</p>
          <p v-if="profileMessage" class="form-success" role="status">{{ profileMessage }}</p>
          <form class="profile-form" @submit.prevent="updateProfile">
            <label class="field">
              <span class="field-label">Name</span>
              <input v-model="profile.name" class="field-input" placeholder="Your full name" />
            </label>
            <label class="field">
              <span class="field-label">Email</span>
              <input v-model="profile.email" class="field-input" type="email" placeholder="you@example.com" />
            </label>
            <div class="form-actions">
              <button class="btn-primary" type="submit" :disabled="savingProfile">
                <span v-if="!savingProfile">Save profile</span>
                <span v-else class="btn-loading">Saving...</span>
              </button>
            </div>
          </form>
        </section>

        <section class="profile-panel profile-panel--alt">
          <div class="panel-header">
            <div>
              <h3>Change password</h3>
              <p class="panel-subtitle">Ensure your account stays secure.</p>
            </div>
          </div>
          <form class="profile-form" @submit.prevent="changePassword">
            <label class="field">
              <span class="field-label">Current password</span>
              <input v-model="password.current_password" class="field-input" type="password" placeholder="••••••••" />
            </label>
            <label class="field">
              <span class="field-label">New password</span>
              <input v-model="password.password" class="field-input" type="password" placeholder="••••••••" />
            </label>
            <label class="field">
              <span class="field-label">Confirm new password</span>
              <input v-model="password.password_confirmation" class="field-input" type="password" placeholder="••••••••" />
            </label>
            <div class="form-actions">
              <button class="btn-ghost" type="submit" :disabled="savingPassword">
                {{ savingPassword ? 'Updating...' : 'Change password' }}
              </button>
            </div>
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
.profile-layout {
  display: grid;
  gap: 22px;
  width: 100%;
  padding: 24px 32px;
}

.profile-grid {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.profile-card {
  position: relative;
  display: grid;
  place-items: center;
  gap: 12px;
  padding: 28px 20px 24px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.06);
  text-align: center;
  overflow: hidden;
}

.profile-card-glow {
  position: absolute;
  inset: auto auto -30px -20px;
  width: 140px;
  height: 140px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(10, 58, 160, 0.18), transparent 70%);
  filter: blur(18px);
  pointer-events: none;
}

.profile-avatar {
  position: relative;
  display: grid;
  place-items: center;
  width: 84px;
  height: 84px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0a3aa0, #0f8a47);
  color: #fff;
  font-size: 30px;
  font-weight: 800;
  box-shadow: 0 14px 28px rgba(10, 58, 160, 0.25);
}

.avatar-text {
  position: relative;
  z-index: 1;
}

.avatar-ring {
  position: absolute;
  inset: -4px;
  border-radius: 28px;
  border: 2px solid rgba(255, 255, 255, 0.35);
}

.profile-name {
  font-size: 18px;
  line-height: 1.1;
  color: #0d1e3b;
  margin-top: 4px;
}

.profile-email {
  color: #667085;
  font-size: 13px;
  line-height: 1.4;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.profile-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  background: #eef3ff;
  color: #0a2e9a;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.profile-badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #0f8a47;
  box-shadow: 0 0 0 3px rgba(15, 138, 71, 0.18);
}

.profile-stack {
  display: grid;
  gap: 16px;
}

.profile-panel {
  padding: 24px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
  display: grid;
  gap: 18px;
}

.profile-panel--alt {
  border-color: rgba(214, 222, 235, 0.8);
}

.panel-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.panel-header h3 {
  margin: 0;
  font-size: 18px;
  color: #0a2e9a;
}

.panel-subtitle {
  margin: 4px 0 0;
  color: #667085;
  font-size: 13px;
  line-height: 1.45;
}

.profile-form {
  display: grid;
  gap: 16px;
}

.field {
  display: grid;
  gap: 6px;
}

.field-label {
  font-size: 13px;
  font-weight: 700;
  color: #31415f;
}

.field-input {
  min-height: 44px;
  padding: 0 14px;
  border: 1px solid #d5deee;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.92);
  color: var(--text);
  outline: none;
  transition: border-color 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.field-input::placeholder {
  color: #a1aec0;
}

.field-input:hover {
  border-color: #c4d0e6;
}

.field-input:focus {
  border-color: rgba(26, 61, 182, 0.5);
  box-shadow: 0 0 0 4px rgba(26, 61, 182, 0.08);
  background: #fff;
}

.form-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 4px;
}

.btn-primary,
.btn-ghost {
  min-height: 44px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid transparent;
  font-weight: 800;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, background 0.18s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
  box-shadow: 0 10px 24px rgba(10, 58, 160, 0.28);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px rgba(10, 58, 160, 0.35);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 8px 18px rgba(10, 58, 160, 0.25);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-loading {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn-loading::after {
  content: "";
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

.btn-ghost {
  background: #fff;
  color: #18233f;
  border-color: #d1d7e5;
}

.btn-ghost:hover:not(:disabled) {
  background: #f6f8fb;
  border-color: #c4cdde;
  transform: translateY(-1px);
}

.form-error {
  padding: 10px 12px;
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.06);
  color: #b91c1c;
  font-size: 13px;
}

.form-success {
  padding: 10px 12px;
  border: 1px solid rgba(15, 138, 71, 0.2);
  border-radius: 10px;
  background: rgba(15, 138, 71, 0.06);
  color: #0f5e43;
  font-size: 13px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (max-width: 980px) {
  .profile-grid {
    grid-template-columns: 1fr;
  }

  .profile-card {
    grid-template-columns: auto 1fr;
    grid-template-rows: auto auto;
    text-align: left;
    gap: 10px 14px;
  }

  .profile-avatar {
    grid-row: 1 / 3;
  }

  .profile-email {
    white-space: normal;
    overflow: visible;
    text-overflow: clip;
    max-width: none;
  }

  .profile-badge {
    justify-self: start;
  }
}
</style>
