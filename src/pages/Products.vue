<template>
  <div class="catalog-page">
    <section class="catalog-hero">
      <div class="catalog-copy">
        <div class="pill">Public Catalog</div>
        <h1>Products</h1>
        <p>
          Browse the live catalog before logging in. Search by name, filter by category, and open any product detail page.
        </p>
        <div class="catalog-hero-meta">
          <div>
            <strong>{{ totalProducts }}</strong>
            <span>Products found</span>
          </div>
          <div>
            <strong>{{ categories.length }}</strong>
            <span>Collections</span>
          </div>
        </div>
      </div>
      <div class="catalog-panel">
        <div class="catalog-stat">
          <strong>{{ activeCategoryName }}</strong>
          <span>Current filter</span>
        </div>
        <div class="catalog-spotlight">
          <div class="catalog-spotlight-label">Live assortment</div>
          <strong>{{ products.length || 0 }} items ready</strong>
          <p>Curated inventory from the backend, grouped by collection and searchable in real time.</p>
          <div class="catalog-spotlight-pills">
            <span>Search</span>
            <span>Filter</span>
            <span>Browse</span>
          </div>
        </div>
      </div>
    </section>

    <section class="catalog-layout">
      <aside class="catalog-sidebar">
        <div class="catalog-sidebar-card">
          <div class="section-eyebrow">Filter catalog</div>
          <h3>Search and refine</h3>
          <label class="catalog-field">
            <span class="material-symbols-outlined">search</span>
            <input v-model="filters.search" placeholder="Search products" @keyup.enter="loadProducts" />
          </label>

          <select v-model="filters.category_id" class="catalog-select" @change="loadProducts">
            <option value="">All categories</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">
              {{ category.name }}
            </option>
          </select>

          <div class="catalog-actions">
            <button class="primary-btn" @click="loadProducts">Filter</button>
            <button class="ghost-btn" type="button" @click="resetFilters">Reset</button>
          </div>
        </div>

        <div class="catalog-sidebar-card">
          <div class="section-eyebrow">Quick collections</div>
          <div class="catalog-chips">
            <button
              v-for="category in categories"
              :key="category.id"
              class="catalog-chip"
              :class="{ active: String(filters.category_id) === String(category.id) }"
              type="button"
              @click="selectCategory(category.id)"
            >
              {{ category.name }}
              <span class="catalog-chip-count">{{ category.products_count || 0 }}</span>
            </button>
          </div>
        </div>
      </aside>

      <div class="catalog-results">
        <div class="catalog-results-head">
          <div>
            <p class="section-eyebrow">Live inventory</p>
            <h2>Browse products</h2>
          </div>
          <div class="catalog-results-sort">
            <span>Showing {{ products.length }} items</span>
          </div>
        </div>

        <div v-if="products.length" class="product-grid catalog-grid">
          <ProductCard v-for="product in products" :key="product.id" :product="product" />
        </div>
        <div v-else class="empty-state">
          <h3>No products found</h3>
          <p>Try another search term, choose a different collection, or reset filters to view the live catalog.</p>
          <div class="empty-state-actions">
            <button class="primary-btn" type="button" @click="resetFilters">Reset filters</button>
            <RouterLink class="ghost-btn" to="/categories">View categories</RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import api from '../services/api';
import ProductCard from '../components/ProductCard.vue';

const route = useRoute();
const products = ref([]);
const categories = ref([]);
const totalProducts = ref(0);
const filters = reactive({
  search: '',
  category_id: '',
});

const activeCategoryName = computed(() => {
  if (!filters.category_id) return 'All categories';
  return categories.value.find((category) => String(category.id) === String(filters.category_id))?.name || 'Selected';
});

async function loadProducts() {
  const params = {};
  if (filters.search) params.search = filters.search;
  if (filters.category_id) params.category_id = filters.category_id;
  const { data } = await api.get('/products', { params });
  const list = data.data || data;
  totalProducts.value = Number(data.total || list.length || 0);
  products.value = Array.isArray(list) ? list : [];
}

async function loadCategories() {
  const { data } = await api.get('/categories');
  categories.value = Array.isArray(data) ? data : [];
}

function selectCategory(categoryId) {
  filters.category_id = String(filters.category_id) === String(categoryId) ? '' : categoryId;
  loadProducts();
}

function resetFilters() {
  filters.search = '';
  filters.category_id = '';
  loadProducts();
}

function syncFiltersFromRoute() {
  filters.search = String(route.query.q || route.query.search || '');
  filters.category_id = String(route.query.category_id || '');
}

watch(
  () => [route.query.q, route.query.search, route.query.category_id],
  async () => {
    syncFiltersFromRoute();
    await loadProducts();
  },
  { immediate: true },
);

onMounted(loadCategories);
</script>
