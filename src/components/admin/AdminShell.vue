<template>
  <div class="admin-shell">
    <aside class="sidebar">
      <div class="brand-block">
        <p class="eyebrow">Admin Console</p>
        <h1>GenShop</h1>
        <p class="subcopy">Manage catalog, customers, and orders.</p>
      </div>

      <nav class="side-nav" aria-label="Admin navigation">
        <RouterLink to="/admin/dashboard">Dashboard</RouterLink>
        <RouterLink to="/admin/categories">Categories</RouterLink>
        <RouterLink to="/admin/products">Products</RouterLink>
        <RouterLink to="/admin/orders">Orders</RouterLink>
        <RouterLink to="/admin/users">Users</RouterLink>
        <RouterLink to="/admin/logout" class="logout-link">Logout</RouterLink>
      </nav>

      <div class="side-footer">
        <div class="user-chip">
          <div class="avatar">{{ initials }}</div>
          <div class="user-meta">
            <strong>{{ userName }}</strong>
            <span>{{ userEmail }}</span>
          </div>
        </div>
      </div>
    </aside>

    <main class="content">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();

const userName = computed(() => auth.user?.name || 'Admin User');
const userEmail = computed(() => auth.user?.email || 'admin@example.com');
const initials = computed(() =>
  (userName.value || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join(''),
);
</script>

<style scoped>
.admin-shell {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  min-height: 100vh;
  background:
    radial-gradient(circle at top left, rgba(10, 58, 160, 0.12), transparent 24%),
    radial-gradient(circle at bottom right, rgba(15, 138, 71, 0.08), transparent 20%),
    #f5f7fc;
  color: #17223f;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 28px 0 18px;
  border-right: 1px solid #d6deeb;
  background: rgba(250, 251, 255, 0.96);
}

.brand-block {
  padding: 0 24px 18px;
}

.eyebrow {
  margin: 0 0 10px;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: 32px;
  line-height: 0.96;
  letter-spacing: -0.04em;
  color: #0a2e9a;
}

.subcopy {
  margin: 10px 0 0;
  color: #667085;
}

.side-nav {
  display: grid;
  gap: 6px;
  padding: 18px 14px 0;
}

.side-nav a {
  display: flex;
  align-items: center;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  color: #2a3559;
  font-weight: 700;
}

.side-nav a.router-link-active {
  background: #dbe8ff;
  color: #0a3aa0;
}

.logout-link {
  margin-top: 8px;
}

.side-footer {
  margin-top: auto;
  padding: 18px 18px 0;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid #d6deeb;
}

.avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #2442b8;
  color: #fff;
  font-weight: 800;
}

.user-meta strong,
.user-meta span {
  display: block;
}

.user-meta span {
  color: #667085;
  font-size: 13px;
  max-width: 170px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.content {
  padding: 24px 32px 32px;
}

@media (max-width: 1180px) {
  .admin-shell {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: relative;
    height: auto;
  }

  .content {
    padding-top: 16px;
  }
}

@media (max-width: 760px) {
  .content {
    padding: 18px;
  }
}
</style>
