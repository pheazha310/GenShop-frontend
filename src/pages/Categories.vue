<template>
  <div class="catalog-page">
    <section class="catalog-hero category-hero">
      <div class="catalog-copy">
        <div class="pill">Collections</div>
        <h1>Categories</h1>
        <p>
          Explore live collections before logging in. Each category opens the product catalog filtered for that collection.
        </p>
        <div class="catalog-hero-meta">
          <div>
            <strong>{{ categories.length }}</strong>
            <span>Collections</span>
          </div>
          <div>
            <strong>{{ totalProducts }}</strong>
            <span>Live products</span>
          </div>
        </div>
      </div>
      <div class="catalog-panel category-panel">
        <div class="catalog-stat">
          <strong>{{ categories.length }}</strong>
          <span>Live categories</span>
        </div>
        <div class="catalog-spotlight catalog-spotlight-categories">
          <div class="catalog-spotlight-label">Open collections</div>
          <strong>{{ totalProducts || 0 }} products</strong>
          <p>Tap a collection to open a filtered product browse page immediately.</p>
          <div class="catalog-spotlight-pills">
            <span>Phones</span>
            <span>Laptops</span>
            <span>Accessories</span>
          </div>
        </div>
      </div>
    </section>

    <div v-if="categories.length" class="category-grid">
      <RouterLink
        v-for="category in categories"
        :key="category.id"
        class="category-card"
        :to="{ name: 'products', query: { category_id: category.id } }"
      >
        <div class="category-card-visual" :class="`tone-${(category.id % 4) + 1}`">
          <span>{{ category.name.slice(0, 1) }}</span>
        </div>
        <div class="category-card-body">
          <div class="category-card-top">
            <h3>{{ category.name }}</h3>
            <span class="material-symbols-outlined">arrow_forward</span>
          </div>
          <p>{{ category.description || 'Browse products from this collection.' }}</p>
          <div class="category-card-footer">
            <span class="category-card-link">{{ category.products_count || 0 }} products</span>
            <span class="category-card-arrow">Open</span>
          </div>
        </div>
      </RouterLink>
    </div>
    <div v-else class="empty-state categories-empty">
      <h3>No categories available</h3>
      <p>Add seeded categories or connect to the backend to populate live collections.</p>
      <RouterLink class="primary-btn" to="/products">Browse products</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';

const categories = ref([]);
const totalProducts = ref(0);

async function loadCategories() {
  const { data } = await api.get('/categories');
  categories.value = Array.isArray(data) ? data : [];
  totalProducts.value = categories.value.reduce((sum, category) => sum + Number(category.products_count || 0), 0);
}

onMounted(loadCategories);
</script>
