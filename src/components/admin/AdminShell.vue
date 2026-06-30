<template>
  <div class="admin-shell">
    <aside class="sidebar">
      <div class="brand-block">
        <p class="eyebrow">Admin Console</p>
        <h1>GenShop</h1>
        <p class="subcopy">Manage catalog, customers, and orders.</p>
      </div>

      <nav class="side-nav" aria-label="Admin navigation">
    <RouterLink to="/admin/dashboard">
      <span class="nav-icon material-symbols-rounded">dashboard</span>
      Dashboard
    </RouterLink>
    <RouterLink to="/admin/categories">
      <span class="nav-icon material-symbols-rounded">category</span>
      Categories
    </RouterLink>
    <RouterLink to="/admin/products">
      <span class="nav-icon material-symbols-rounded">inventory_2</span>
      Products
    </RouterLink>
    <RouterLink to="/admin/orders">
      <span class="nav-icon material-symbols-rounded">receipt_long</span>
      Orders
    </RouterLink>
    <RouterLink to="/admin/users">
      <span class="nav-icon material-symbols-rounded">people</span>
      Users
    </RouterLink>
    <RouterLink to="/admin/logout" class="logout-link">
      <span class="nav-icon material-symbols-rounded">logout</span>
      Logout
    </RouterLink>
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
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&display=swap');

* {
  box-sizing: border-box;
}

.admin-shell {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 28px 0 18px;
  border-right: 1px solid var(--border);
  background: var(--panel);
}

.brand-block {
  padding: 0 24px 22px;
}

.eyebrow {
  margin: 0 0 10px;
  color: var(--accent);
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
  color: var(--primary-dark);
  font-family: "Manrope", "Inter", ui-sans-serif, system-ui, sans-serif;
}

.subcopy {
  margin: 10px 0 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.side-nav {
  display: grid;
  gap: 6px;
  padding: 18px 14px 0;
  flex: 1;
}

.side-nav a {
  display: flex;
  align-items: center;
  min-height: 50px;
  padding: 12px 16px;
  border-radius: var(--radius-md);
  color: #4a5568;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.2s ease;
  position: relative;
  text-decoration: none;
  gap: 14px;
}

.nav-icon {
  font-size: 20px;
  color: inherit;
  opacity: 0.7;
  transition: opacity 0.2s ease;
}

.side-nav a:hover {
  background: #eef2ff;
  color: #1a3db6;
}

.side-nav a:hover .nav-icon,
.side-nav a.router-link-active .nav-icon {
  opacity: 1;
}

.side-nav a.router-link-active {
  background: #dbe8ff;
  color: #0a3aa0;
  font-weight: 700;
  box-shadow: inset 3px 0 0 #0a3aa0;
}

.logout-link {
  margin-top: 12px;
  color: #dc2626;
}

.logout-link:hover {
  background: rgba(220, 38, 38, 0.06) !important;
  color: #b91c1c !important;
}

.logout-link.router-link-active::before {
  background: #dc2626 !important;
  display: none;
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
  border-top: 1px solid var(--border);
}

.avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  font-weight: 800;
  font-size: 14px;
  box-shadow: 0 8px 20px rgba(26, 61, 182, 0.25);
}

.user-meta strong,
.user-meta span {
  display: block;
}

.user-meta strong {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}

.user-meta span {
  color: var(--muted);
  font-size: 12px;
  max-width: 170px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.content {
  padding: 28px 32px 32px;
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
    padding-top: 18px;
  }
}

@media (max-width: 860px) {
  .content {
    padding: 18px;
  }

  .side-nav a {
    min-height: 42px;
    padding: 10px 14px;
  }
}
</style>
