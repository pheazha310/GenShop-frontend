<template>
  <div class="page-shell">
    <section class="page-hero">
      <div class="hero-copy">
        <p class="eyebrow">Saved</p>
        <h1>Wishlist</h1>
        <p class="hero-description">
          Private list from the API. Keep products here, compare them later, and move favorites into checkout when
          you are ready.
        </p>
        <div class="hero-pills">
          <span>{{ items.length }} saved item<span v-if="items.length !== 1">s</span></span>
          <span>Private to your account</span>
        </div>
      </div>
      <div class="hero-aside">
        <div class="hero-aside-card">
          <span class="hero-aside-label">Collection health</span>
          <strong>{{ items.length }}</strong>
          <p>Products are waiting to be moved to cart or revisited later.</p>
        </div>
        <RouterLink class="primary-btn hero-action" to="/products">Browse products</RouterLink>
      </div>
    </section>

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">Collection</span>
            <h3>Saved items</h3>
          </div>
          <RouterLink class="ghost-link" to="/products">Continue shopping</RouterLink>
        </div>

        <div v-if="items.length" class="wishlist-list">
          <article v-for="item in items" :key="item.id" class="wishlist-card">
            <div class="thumb" :style="thumbStyle(item.product)">
              <span v-if="!thumbStyle(item.product).backgroundImage">{{ item.product?.name?.slice(0, 1) }}</span>
            </div>
            <div class="wishlist-copy">
              <div class="wishlist-copy-head">
                <strong>{{ item.product?.name }}</strong>
                <span class="price">${{ Number(item.product?.price || 0).toFixed(2) }}</span>
              </div>
              <p class="muted">{{ item.product?.category?.name || 'Product' }}</p>
              <div class="wishlist-meta">
                <span class="meta-pill">Saved from catalog</span>
                <span class="meta-pill muted-pill">Ready when you are</span>
              </div>
            </div>
            <button class="ghost-btn danger" type="button" @click="removeItem(item.product_id)">Remove</button>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">
            <span class="material-symbols-outlined">favorite</span>
          </div>
          <h3>Your wishlist is empty</h3>
          <p>Save products here to compare them later or come back after browsing the catalog.</p>
          <RouterLink class="primary-btn" to="/products">Browse products</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="side-stat highlight">
          <span>Saved items</span>
          <strong>{{ items.length }}</strong>
          <p>Curate your favorites in one place.</p>
        </div>
        <div class="side-stat">
          <span>Next step</span>
          <strong>Add to cart</strong>
          <p>Move the best picks into checkout when ready.</p>
        </div>
        <p class="side-copy">
          Wishlist items are private to your account and can be moved into checkout whenever you're ready.
        </p>
        <RouterLink class="primary-btn full" to="/products">Discover more</RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';

const items = ref([]);

async function loadItems() {
  const { data } = await api.get('/wishlist');
  items.value = data;
}

async function removeItem(productId) {
  await api.delete(`/wishlist/${productId}`);
  await loadItems();
}

function thumbStyle(product) {
  const image = product?.image || product?.images?.[0]?.path || '';
  return image ? { backgroundImage: `url(${image})` } : {};
}

onMounted(loadItems);
</script>

<style scoped>
.page-shell {
  display: grid;
  gap: 24px;
  width: 100%;
  padding: 24px 32px;
}

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) 320px;
  gap: 24px;
}

.panel {
  padding: 28px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.panel-head h3,
.empty-state h3 {
  margin: 0;
  color: #0a2e9a;
}

.ghost-link {
  color: #0a3aa0;
  font-weight: 700;
}

.wishlist-list {
  display: grid;
  gap: 16px;
}

.wishlist-card {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: center;
  padding: 16px;
  border: 1px solid #e4ebf5;
  background: #fff;
}

.thumb {
  width: 72px;
  height: 72px;
  display: grid;
  place-items: center;
  border-radius: 16px;
  background: linear-gradient(135deg, #dbe8ff, #eef3ff);
  background-size: cover;
  background-position: center;
  color: #0a2e9a;
  font-size: 28px;
  font-weight: 800;
}

.wishlist-copy strong {
  display: block;
  font-size: 16px;
}

.muted,
.side-copy {
  color: #667085;
}

.wishlist-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  font-weight: 800;
}

.ghost-btn,
.primary-btn {
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid transparent;
  font-weight: 700;
  cursor: pointer;
}

.ghost-btn {
  background: #fff;
  color: #18233f;
  border-color: #d6deeb;
}

.ghost-btn.danger {
  color: #be3a2b;
}

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #0a3aa0;
  color: #fff;
}

.empty-state {
  display: grid;
  place-items: center;
  gap: 12px;
  min-height: 320px;
  text-align: center;
  padding: 24px;
  border: 1px dashed #cfd9ea;
  background: linear-gradient(180deg, rgba(238, 243, 255, 0.72), rgba(255, 255, 255, 0.9));
}

.empty-icon {
  width: 68px;
  height: 68px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: #dff5ea;
  color: #0f5e43;
  font-size: 30px;
}

.side-panel {
  display: grid;
  gap: 16px;
  align-content: start;
}

.side-stat {
  padding: 16px;
  border: 1px solid #e4ebf5;
  background: #f8fbff;
}

.side-stat span {
  display: block;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.side-stat strong {
  display: block;
  margin-top: 6px;
  font-size: 20px;
  color: #0d1e3b;
}

.full {
  width: 100%;
}

@media (max-width: 980px) {
  .page-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .wishlist-card {
    grid-template-columns: 1fr;
  }

  .ghost-btn {
    width: 100%;
  }
}

.page-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 24px;
  padding: 32px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(15, 138, 71, 0.1), transparent 28%),
    linear-gradient(180deg, rgba(245, 248, 255, 0.96), rgba(255, 255, 255, 0.86));
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);
}

.hero-copy {
  display: grid;
  gap: 12px;
  align-content: start;
}

.hero-copy h1 {
  margin: 0;
  font-size: clamp(2.1rem, 4vw, 3.8rem);
  line-height: 0.96;
  color: #132a8b;
}

.hero-description {
  margin: 0;
  max-width: 64ch;
  color: #667085;
  line-height: 1.55;
}

.hero-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.hero-pills span,
.meta-pill {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid rgba(208, 217, 235, 0.95);
  background: rgba(255, 255, 255, 0.82);
  color: #2c3a61;
  font-size: 13px;
  font-weight: 700;
}

.meta-pill.muted-pill {
  background: rgba(241, 244, 248, 0.9);
  color: #667085;
}

.hero-aside {
  display: grid;
  align-content: start;
  gap: 16px;
}

.hero-aside-card {
  display: grid;
  gap: 8px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(214, 222, 235, 0.95);
  background: rgba(255, 255, 255, 0.8);
}

.hero-aside-label,
.panel-kicker {
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.hero-aside-card strong {
  color: #132a8b;
  font-size: 2.1rem;
  line-height: 1;
}

.hero-aside-card p,
.side-copy,
.muted {
  color: #667085;
}

.hero-action {
  width: 100%;
}

.panel {
  border-radius: 24px;
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.05);
  border-color: rgba(214, 222, 235, 0.92);
  background: rgba(255, 255, 255, 0.94);
}

.panel-head > div {
  display: grid;
  gap: 2px;
}

.panel-head h3,
.empty-state h3 {
  margin: 4px 0 0;
  color: #0a2e9a;
}

.wishlist-card {
  border-radius: 20px;
  border-color: rgba(228, 235, 245, 0.98);
}

.wishlist-copy {
  min-width: 0;
}

.wishlist-copy-head {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
}

.wishlist-copy strong {
  color: #132a8b;
}

.price {
  color: #173a8f;
  font-weight: 800;
}

.wishlist-meta {
  flex-wrap: wrap;
}

.primary-btn {
  border-radius: 999px;
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
  box-shadow: 0 14px 30px rgba(16, 46, 138, 0.22);
}

.ghost-btn {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
}

.empty-state {
  border-radius: 24px;
  border-color: #cfd9ea;
  background:
    radial-gradient(circle at top, rgba(15, 138, 71, 0.08), transparent 32%),
    linear-gradient(180deg, rgba(238, 243, 255, 0.72), rgba(255, 255, 255, 0.9));
}

.empty-icon .material-symbols-outlined {
  font-size: 30px;
}

.side-panel {
  display: grid;
  gap: 18px;
  align-content: start;
}

.side-stat {
  display: grid;
  gap: 4px;
  padding: 16px;
  border: 1px solid rgba(228, 235, 245, 0.98);
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fbff, #ffffff);
}

.side-stat.highlight {
  background: linear-gradient(180deg, rgba(237, 248, 242, 0.95), rgba(255, 255, 255, 0.96));
}

.side-stat p {
  margin: 0;
  color: #667085;
  line-height: 1.45;
  font-size: 14px;
}

@media (max-width: 980px) {
  .page-hero {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-hero,
  .panel {
    padding: 22px;
  }
}
</style>
