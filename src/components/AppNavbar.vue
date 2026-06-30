<template>
  <header class="topbar">
    <div class="brand-group">
      <RouterLink class="brand" to="/">
        <span class="brand-mark">GenShop</span>
      </RouterLink>
      <span class="brand-tag">Curated shopping</span>
    </div>

    <nav class="nav-links" aria-label="Primary">
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/products">Products</RouterLink>
      <RouterLink to="/categories">Categories</RouterLink>
    </nav>

    <div class="nav-actions">
      <div class="search-field" role="search" aria-label="Search products">
        <span class="material-symbols-outlined search-icon">search</span>
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search products..."
          autocomplete="off"
          @focus="showSuggestions = searchQuery.trim().length >= 2"
          @keydown.enter.prevent="submitSearch"
          @keydown.esc="hideSuggestions"
        />
        <button v-if="searchQuery" class="search-clear" type="button" aria-label="Clear search" @click="clearSearch">
          <span class="material-symbols-outlined">close</span>
        </button>
        <div v-if="showSuggestions" class="search-dropdown" role="listbox">
          <div class="search-dropdown-head">
            <span>Live search</span>
            <span>{{ isSearching ? 'Searching' : `${searchResults.length} results` }}</span>
          </div>
          <button
            v-for="product in searchResults"
            :key="product.id"
            class="search-result"
            type="button"
            @click="openProduct(product)"
          >
            <div class="search-result-thumb" :style="productThumb(product)">
              <span v-if="!productThumb(product).backgroundImage">{{ product.name.slice(0, 1) }}</span>
            </div>
            <div class="search-result-copy">
              <strong>{{ product.name }}</strong>
              <span>{{ product.category?.name || 'Product' }}</span>
            </div>
            <div class="search-result-price">${{ Number(product.price || 0).toFixed(2) }}</div>
          </button>
          <RouterLink class="search-result search-result-viewall" :to="{ name: 'products', query: searchRouteQuery }">
            View all results
          </RouterLink>
        </div>
      </div>

      <div class="quick-actions" aria-label="Quick actions">
        <RouterLink class="icon-btn" :class="{ pulse: ui.lastAction === 'wishlist' }" to="/wishlist" aria-label="Wishlist">
          <span class="material-symbols-outlined">favorite</span>
          <span v-if="ui.wishlistCount > 0" class="icon-badge">{{ iconBadge(ui.wishlistCount) }}</span>
        </RouterLink>
        <RouterLink class="icon-btn cart-btn" :class="{ pulse: ui.lastAction === 'cart' }" to="/cart" aria-label="Cart">
          <span class="material-symbols-outlined">shopping_cart</span>
          <span v-if="ui.cartCount > 0" class="cart-badge">{{ iconBadge(ui.cartCount) }}</span>
        </RouterLink>
        <RouterLink class="icon-btn" :class="{ pulse: ui.lastAction === 'orders' }" to="/orders" aria-label="Orders">
          <span class="material-symbols-outlined">inventory_2</span>
          <span v-if="ui.orderCount > 0" class="icon-badge orders">{{ iconBadge(ui.orderCount) }}</span>
        </RouterLink>
      </div>

      <div v-if="auth.isAuthenticated" class="account-menu" :class="{ open: accountMenuOpen }" @keydown.escape="accountMenuOpen = false">
        <button class="account-trigger" type="button" @click="toggleAccountMenu" :aria-expanded="accountMenuOpen">
          <span class="avatar-btn">
            <img v-if="avatarSrc" :src="avatarSrc" alt="" />
            <span v-else>{{ userInitials }}</span>
          </span>
          <span class="account-copy">
            <strong>{{ auth.user?.name || 'Account' }}</strong>
            <small>{{ auth.user?.is_admin ? 'Admin' : 'Customer' }}</small>
          </span>
          <span class="material-symbols-outlined caret">expand_more</span>
        </button>

        <div v-if="accountMenuOpen" class="account-dropdown">
          <RouterLink class="account-link" to="/orders" @click="accountMenuOpen = false">Orders</RouterLink>
          <RouterLink class="account-link" to="/profile" @click="accountMenuOpen = false">Profile</RouterLink>
          <RouterLink class="account-link" :to="auth.user?.is_admin ? '/admin/dashboard' : '/profile'" @click="accountMenuOpen = false">
            {{ auth.user?.is_admin ? 'Admin' : 'Account' }}
          </RouterLink>
          <RouterLink class="account-link danger" to="/logout" @click="accountMenuOpen = false">Logout</RouterLink>
        </div>
      </div>

      <template v-else>
        <RouterLink class="nav-text-link" to="/login">Login</RouterLink>
        <RouterLink class="register-btn" to="/register">Register</RouterLink>
      </template>
    </div>
  </header>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import api from '../services/api';
import { useUiStore } from '../stores/ui';

const auth = useAuthStore();
const ui = useUiStore();
const router = useRouter();
const searchQuery = ref('');
const searchResults = ref([]);
const showSuggestions = ref(false);
const isSearching = ref(false);
const accountMenuOpen = ref(false);
let searchTimer = null;
let searchAbortController = null;
const searchCache = new Map();

const avatarSrc = computed(() => auth.user?.avatar || auth.user?.image || auth.user?.photo || '');
const userInitials = computed(() => {
  const name = auth.user?.name || 'User';
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
});

const searchRouteQuery = computed(() => {
  const query = searchQuery.value.trim();
  return query ? { q: query } : {};
});

function productThumb(product) {
  const image = product?.image || product?.images?.[0]?.path || '';
  return image ? { backgroundImage: `url(${image})` } : {};
}

function iconBadge(value) {
  return value > 99 ? '99+' : String(value);
}

function hideSuggestions() {
  showSuggestions.value = false;
}

function toggleAccountMenu() {
  accountMenuOpen.value = !accountMenuOpen.value;
}

function clearSearch() {
  searchQuery.value = '';
  searchResults.value = [];
  showSuggestions.value = false;
}

function openProduct(product) {
  hideSuggestions();
  router.push({ name: 'product-detail', params: { id: product.id } });
}

function submitSearch() {
  const query = searchQuery.value.trim();
  hideSuggestions();
  if (!query) return;
  router.push({ name: 'products', query: { q: query } });
}

async function loadCartCount() {
  if (!auth.isAuthenticated) {
    safeSetCounts({ cart: 0, wishlist: 0, orders: 0 });
    return;
  }

  try {
    const [cartResponse, wishlistResponse, ordersResponse] = await Promise.all([
      api.get('/cart'),
      api.get('/wishlist'),
      api.get('/orders'),
    ]);

    const cartItems = Array.isArray(cartResponse.data) ? cartResponse.data : [];
    const wishlistItems = Array.isArray(wishlistResponse.data) ? wishlistResponse.data : [];
    const orderItems = Array.isArray(ordersResponse.data) ? ordersResponse.data : [];

    safeSetCounts({
      cart: cartItems.reduce((sum, item) => sum + Number(item.quantity || 0), 0),
      wishlist: wishlistItems.length,
      orders: orderItems.length,
    });
  } catch {
    safeSetCounts({ cart: 0, wishlist: 0, orders: 0 });
  }
}

function safeSetCounts(payload) {
  if (typeof ui.setCounts === 'function') {
    ui.setCounts(payload);
    return;
  }

  ui.counts = {
    cart: Number(payload.cart || 0),
    wishlist: Number(payload.wishlist || 0),
    orders: Number(payload.orders || 0),
  };
}

async function searchProducts(term) {
  const query = term.trim();
  if (query.length < 2) {
    searchResults.value = [];
    return;
  }

  const cachedResults = searchCache.get(query.toLowerCase());
  if (cachedResults) {
    searchResults.value = cachedResults;
    showSuggestions.value = true;
    return;
  }

  if (searchAbortController) {
    searchAbortController.abort();
  }
  const controller = new AbortController();
  searchAbortController = controller;

  isSearching.value = true;
  try {
    const { data } = await api.get('/products', {
      params: { search: query },
      signal: controller.signal,
    });
    const list = data.data || data;
    const results = Array.isArray(list) ? list.slice(0, 5) : [];
    searchCache.set(query.toLowerCase(), results);
    searchResults.value = results;
    showSuggestions.value = true;
  } catch {
    if (controller.signal.aborted) return;
    searchResults.value = [];
  } finally {
    if (searchAbortController === controller) {
      isSearching.value = false;
      searchAbortController = null;
    }
  }
}

watch(
  searchQuery,
  (value) => {
    clearTimeout(searchTimer);
    const query = value.trim();
    if (query.length < 2) {
      searchResults.value = [];
      showSuggestions.value = false;
      return;
    }

    searchTimer = setTimeout(() => {
      searchProducts(query);
    }, 220);
  },
  { flush: 'post' },
);

watch(
  () => auth.isAuthenticated,
  () => {
    loadCartCount();
  },
  { immediate: true },
);

onMounted(() => {
  window.addEventListener('shop:sync-activity', loadCartCount);
  document.addEventListener('click', onDocumentClick);
});

onBeforeUnmount(() => {
  clearTimeout(searchTimer);
  if (searchAbortController) {
    searchAbortController.abort();
  }
  window.removeEventListener('shop:sync-activity', loadCartCount);
  document.removeEventListener('click', onDocumentClick);
});

function onDocumentClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (!target.closest('.search-field')) {
    hideSuggestions();
  }
  if (!target.closest('.account-menu')) {
    accountMenuOpen.value = false;
  }
}

</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 18px;
  min-height: 78px;
  padding: 12px 20px;
  background: rgba(246, 248, 255, 0.94);
  border-bottom: 1px solid rgba(208, 217, 235, 0.88);
  backdrop-filter: blur(14px);
}

.brand-group {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.brand {
  display: inline-flex;
  align-items: center;
}

.brand-mark {
  font-size: clamp(1.85rem, 2.2vw, 2.3rem);
  line-height: 1;
  letter-spacing: -0.05em;
  color: #0a2e9a;
  font-weight: 900;
}

.brand-tag {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(15, 138, 71, 0.1);
  color: #0f8a47;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.nav-links {
  display: flex;
  justify-content: center;
  gap: 6px;
  min-width: 0;
  padding: 4px;
}

.nav-links a {
  padding: 10px 14px;
  border-radius: 999px;
  color: #2c3a61;
  font-size: 15px;
  font-weight: 700;
  line-height: 1;
}

.nav-links a.router-link-active {
  background: rgba(26, 61, 182, 0.08);
  color: #0a2e9a;
}

.nav-links a:hover {
  background: rgba(26, 61, 182, 0.06);
  color: #0a2e9a;
}

.nav-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  min-width: 0;
}

.search-field {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  width: min(360px, 32vw);
  min-width: 220px;
  height: 42px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(191, 205, 232, 0.95);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(244, 248, 255, 0.94));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.search-field:focus-within {
  border-color: rgba(26, 61, 182, 0.35);
  box-shadow:
    0 12px 26px rgba(16, 42, 134, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.search-field input {
  width: 100%;
  border: 0;
  background: transparent;
  outline: none;
  color: #223056;
  font-size: 15px;
}

.search-field input::placeholder {
  color: #8b96a8;
}

.search-icon {
  color: #65749b;
  font-size: 19px;
}

.search-clear {
  display: inline-grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 50%;
  background: rgba(26, 61, 182, 0.08);
  color: #3350bc;
  cursor: pointer;
}

.search-clear .material-symbols-outlined {
  font-size: 16px;
}

.search-dropdown {
  position: absolute;
  top: calc(100% + 10px);
  left: 0;
  width: min(420px, 86vw);
  padding: 12px;
  border: 1px solid rgba(194, 208, 233, 0.95);
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 24px 48px rgba(16, 31, 72, 0.14);
  z-index: 40;
}

.search-dropdown-head {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 8px;
  color: #667085;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.search-result {
  width: 100%;
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 10px 8px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}

.search-result:hover {
  background: rgba(26, 61, 182, 0.06);
}

.search-result-thumb {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0f1f38, #173a8f);
  background-size: cover;
  background-position: center;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 800;
}

.search-result-copy {
  min-width: 0;
  display: grid;
  gap: 2px;
}

.search-result-copy strong {
  font-size: 14px;
  color: #1a2442;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.search-result-copy span {
  color: #667085;
  font-size: 12px;
}

.search-result-price {
  color: #173a8f;
  font-size: 13px;
  font-weight: 800;
}

.search-result-viewall {
  display: inline-flex;
  justify-content: center;
  margin-top: 8px;
  padding: 10px 12px;
  border-radius: 999px;
  background: rgba(26, 61, 182, 0.08);
  color: #2442b8;
  font-size: 13px;
  font-weight: 800;
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  position: relative;
  display: inline-grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid rgba(206, 217, 235, 0.9);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #141b3d;
  box-shadow: 0 8px 18px rgba(16, 31, 72, 0.05);
}

.icon-btn:hover {
  background: rgba(26, 61, 182, 0.08);
  transform: translateY(-1px);
}

.icon-btn.pulse {
  animation: iconPulse 0.85s ease;
}

.icon-btn .material-symbols-outlined {
  font-size: 18px;
}

.icon-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  border: 2px solid #f6f8ff;
  background: #0f8a47;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  line-height: 1;
}

.icon-badge.orders {
  background: #173a8f;
}

.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  border: 2px solid #f6f8ff;
  background: #0f8a47;
  color: #fff;
  font-size: 10px;
  font-weight: 800;
  line-height: 14px;
}

.account-menu {
  position: relative;
}

.account-trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px 6px 6px;
  border: 1px solid rgba(206, 217, 235, 0.92);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 10px 22px rgba(16, 31, 72, 0.05);
  cursor: pointer;
}

.avatar-btn {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(135deg, #173a8f, #0f8a47);
  color: #fff;
  font-size: 12px;
  font-weight: 800;
}

.avatar-btn img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.account-copy {
  display: grid;
  gap: 1px;
  text-align: left;
}

.account-copy strong {
  color: #1a2442;
  font-size: 13px;
  line-height: 1.1;
}

.account-copy small {
  color: #667085;
  font-size: 11px;
  line-height: 1.1;
}

.caret {
  color: #5f6c8d;
  font-size: 18px;
}

.account-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 180px;
  padding: 8px;
  border: 1px solid rgba(194, 208, 233, 0.95);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 24px 48px rgba(16, 31, 72, 0.14);
  display: grid;
  gap: 4px;
  z-index: 45;
}

.account-link {
  display: flex;
  align-items: center;
  min-height: 38px;
  padding: 0 10px;
  border-radius: 12px;
  color: #223056;
  font-weight: 700;
}

.account-link:hover {
  background: rgba(26, 61, 182, 0.06);
}

.account-link.danger {
  color: #be3a2b;
}

.nav-text-link {
  display: none;
}

.register-btn {
  min-height: 38px;
  padding: 0 14px;
  border-radius: 999px;
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
  font-size: 14px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

@media (max-width: 1180px) {
  .topbar {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .nav-actions {
    grid-column: 1 / -1;
    justify-content: space-between;
    flex-wrap: wrap;
  }

  .search-field {
    width: min(100%, 520px);
    flex: 1 1 320px;
  }
}

@media (max-width: 860px) {
  .topbar {
    gap: 10px;
    padding: 10px 14px;
  }

  .brand-group {
    gap: 8px;
  }

  .brand-tag {
    display: none;
  }

  .nav-links {
    grid-column: 1 / -1;
    justify-content: flex-start;
    overflow-x: auto;
    scrollbar-width: none;
    padding: 0;
  }

  .nav-links::-webkit-scrollbar {
    display: none;
  }

  .nav-links a {
    white-space: nowrap;
  }

  .nav-actions {
    gap: 10px;
  }

  .quick-actions {
    order: 2;
  }

  .account-menu {
    order: 3;
    width: 100%;
  }

  .account-trigger {
    width: 100%;
    justify-content: space-between;
  }

  .search-field {
    order: 1;
    width: 100%;
    min-width: 0;
  }
}

@media (max-width: 560px) {
  .quick-actions {
    width: 100%;
    justify-content: space-between;
  }

  .search-dropdown {
    width: min(100%, 420px);
  }
}

@keyframes iconPulse {
  0% {
    transform: scale(1);
  }
  40% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
  }
}
</style>
