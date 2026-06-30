<template>
  <div class="catalog-page">
    <section class="category-hero">
      <div class="category-hero-copy">
        <p class="eyebrow">Collections</p>
        <h1>Categories</h1>
        <p class="hero-description">
          Explore live collections before logging in. Each category opens the product catalog filtered for that collection.
        </p>
        <div class="category-hero-meta">
          <div>
            <strong>{{ categories.length }}</strong>
            <span>Collections</span>
          </div>
          <div>
            <strong>{{ totalProducts }}</strong>
            <span>Live products</span>
          </div>
          <div>
            <strong>1 tap</strong>
            <span>To browse</span>
          </div>
        </div>
      </div>

      <div class="category-hero-panel">
        <div class="hero-panel-card">
          <span class="hero-panel-label">Open collections</span>
          <strong>{{ totalProducts || 0 }} products</strong>
          <p>Tap a collection to open a filtered product browse page immediately.</p>
          <div class="hero-panel-pills">
            <span>Men</span>
            <span>Women</span>
            <span>Shoes</span>
            <span>Accessories</span>
            <span>Kids</span>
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
          <small>{{ category.products_count || 0 }} products</small>
        </div>
        <div class="category-card-body">
          <div class="category-card-top">
            <div>
              <p class="category-kicker">Collection</p>
              <h3>{{ category.name }}</h3>
            </div>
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

<style scoped>
.catalog-page {
  width: 100%;
  margin: 0;
  padding: 20px 24px 56px;
  display: grid;
  gap: 26px;
}

.category-hero {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) 360px;
  gap: 22px;
  padding: 30px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 28px;
  background:
    radial-gradient(circle at top right, rgba(13, 58, 176, 0.12), transparent 28%),
    linear-gradient(180deg, rgba(245, 248, 255, 0.96), rgba(255, 255, 255, 0.9));
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.06);
}

.category-hero-copy {
  display: grid;
  gap: 12px;
  align-content: start;
}

.eyebrow,
.hero-panel-label,
.category-kicker {
  margin: 0;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.category-hero-copy h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 4rem);
  line-height: 0.94;
  letter-spacing: -0.05em;
  color: #0d1e3b;
}

.hero-description {
  margin: 0;
  max-width: 62ch;
  color: #667085;
  line-height: 1.55;
}

.category-hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.category-hero-meta > div {
  min-width: 140px;
  padding: 14px 16px;
  border: 1px solid rgba(214, 222, 235, 0.95);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.88);
}

.category-hero-meta strong {
  display: block;
  color: #132a8b;
  font-size: 1.35rem;
  line-height: 1.1;
}

.category-hero-meta span {
  display: block;
  margin-top: 4px;
  color: #667085;
  font-size: 12px;
  font-weight: 700;
}

.category-hero-panel {
  display: grid;
  align-content: start;
}

.hero-panel-card {
  display: grid;
  gap: 10px;
  padding: 22px;
  border-radius: 24px;
  border: 1px solid rgba(214, 222, 235, 0.95);
  background: rgba(255, 255, 255, 0.86);
}

.hero-panel-card strong {
  color: #132a8b;
  font-size: 2.1rem;
  line-height: 1;
}

.hero-panel-card p {
  margin: 0;
  color: #667085;
  line-height: 1.55;
}

.hero-panel-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hero-panel-pills span {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(208, 217, 235, 0.95);
  background: rgba(248, 251, 255, 0.95);
  color: #2c3a61;
  font-size: 13px;
  font-weight: 700;
}

.category-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.category-card {
  display: grid;
  grid-template-columns: 132px minmax(0, 1fr);
  gap: 0;
  overflow: hidden;
  border: 1px solid rgba(213, 219, 234, 0.95);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 16px 36px rgba(15, 23, 42, 0.06);
  transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
}

.category-card:hover {
  transform: translateY(-4px);
  border-color: rgba(16, 47, 153, 0.18);
  box-shadow: 0 22px 48px rgba(15, 23, 42, 0.1);
}

.category-card-visual {
  position: relative;
  display: grid;
  place-items: center;
  gap: 8px;
  min-height: 190px;
  padding: 16px;
  color: rgba(255, 255, 255, 0.96);
  background: linear-gradient(180deg, #0e1a2f, #24344f);
  overflow: hidden;
}

.category-card-visual::after {
  content: "";
  position: absolute;
  inset: 14px;
  border-radius: 18px;
  background: radial-gradient(circle at 50% 25%, rgba(255, 255, 255, 0.16), transparent 45%);
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.category-card-visual span,
.category-card-visual small {
  position: relative;
  z-index: 1;
}

.category-card-visual span {
  font-size: 3.2rem;
  font-weight: 900;
  line-height: 1;
}

.category-card-visual small {
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  opacity: 0.92;
}

.category-card-visual.tone-1 {
  background: linear-gradient(180deg, #0f1f38, #173a8f);
}

.category-card-visual.tone-2 {
  background: linear-gradient(180deg, #13201f, #16523f);
}

.category-card-visual.tone-3 {
  background: linear-gradient(180deg, #322313, #80541e);
}

.category-card-visual.tone-4 {
  background: linear-gradient(180deg, #1d2434, #5a6b8a);
}

.category-card-body {
  display: grid;
  gap: 14px;
  padding: 18px 18px 16px;
  align-content: space-between;
}

.category-card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.category-card-top h3 {
  margin: 2px 0 0;
  font-size: 18px;
  line-height: 1.15;
  color: #132a8b;
}

.category-card-top .material-symbols-outlined {
  color: #173a8f;
  font-size: 24px;
}

.category-card-body p {
  margin: 0;
  color: #667085;
  line-height: 1.55;
  min-height: 48px;
}

.category-card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.category-card-link {
  color: #173a8f;
  font-size: 13px;
  font-weight: 800;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.category-card-arrow {
  color: #667085;
  font-size: 13px;
  font-weight: 800;
}

@media (max-width: 1100px) {
  .category-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .category-hero {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 720px) {
  .catalog-page {
    padding: 14px 12px 40px;
  }

  .category-hero {
    padding: 20px;
  }

  .category-grid {
    grid-template-columns: 1fr;
  }

  .category-card {
    grid-template-columns: 112px 1fr;
  }

  .category-card-visual {
    min-height: 170px;
  }
}
</style>
