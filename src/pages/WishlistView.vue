<template>
  <div class="page-shell">
    <SectionHeading kicker="Saved" title="Wishlist" subtitle="Private list from the API." />

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <h3>{{ items.length }} saved item<span v-if="items.length !== 1">s</span></h3>
          <RouterLink class="ghost-link" to="/products">Continue shopping</RouterLink>
        </div>

        <div v-if="items.length" class="wishlist-list">
          <article v-for="item in items" :key="item.id" class="wishlist-card">
            <div class="thumb" :style="thumbStyle(item.product)">
              <span v-if="!thumbStyle(item.product).backgroundImage">{{ item.product?.name?.slice(0, 1) }}</span>
            </div>
            <div class="wishlist-copy">
              <strong>{{ item.product?.name }}</strong>
              <p class="muted">{{ item.product?.category?.name || 'Product' }}</p>
              <div class="wishlist-meta">
                <span>${{ Number(item.product?.price || 0).toFixed(2) }}</span>
              </div>
            </div>
            <button class="ghost-btn danger" type="button" @click="removeItem(item.product_id)">Remove</button>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">♡</div>
          <h3>Your wishlist is empty</h3>
          <p>Save products here to compare them later or come back after browsing the catalog.</p>
          <RouterLink class="primary-btn" to="/products">Browse products</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="side-stat">
          <span>Saved items</span>
          <strong>{{ items.length }}</strong>
        </div>
        <div class="side-stat">
          <span>Next step</span>
          <strong>Add to cart</strong>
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
import SectionHeading from '../components/SectionHeading.vue';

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
  gap: 20px;
}

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) 320px;
  gap: 18px;
}

.panel {
  padding: 24px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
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
  gap: 14px;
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
  gap: 14px;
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
</style>
