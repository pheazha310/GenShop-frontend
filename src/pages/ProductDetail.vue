<template>
  <div class="detail-page" v-if="product">
    <section class="detail-card">
      <div class="detail-image-wrap">
        <div class="detail-image" :style="detailImageStyle">
          <span v-if="!product.image" class="detail-image-placeholder">Product Image</span>
        </div>
      </div>

      <div class="detail-copy">
        <div class="detail-kicker-row">
          <p class="eyebrow">{{ product.category?.name || 'Featured' }}</p>
          <span class="detail-badge">Curated pick</span>
        </div>
        <h1>{{ product.name }}</h1>
        <p class="muted lead">{{ product.description }}</p>

        <div class="price-row">
          <p class="price">${{ Number(product.price).toFixed(2) }}</p>
          <span class="stock-chip" :class="{ low: Number(product.stock || 0) < 5 }">
            {{ Number(product.stock || 0) > 0 ? `${product.stock} in stock` : 'Out of stock' }}
          </span>
        </div>

        <div class="action-row">
          <button class="primary-btn" type="button" @click="addToCart">Add to Cart</button>
          <button class="ghost-btn" type="button" @click="addToWishlist">Add to Wishlist</button>
        </div>

        <div class="detail-points">
          <div>
            <span>Fast checkout</span>
            <strong>One tap to cart</strong>
          </div>
          <div>
            <span>Save for later</span>
            <strong>Wishlist synced to account</strong>
          </div>
        </div>
      </div>
    </section>

    <section class="reviews-panel">
      <div class="reviews-head">
        <SectionHeading kicker="Reviews" title="Customer Reviews" />
        <span class="reviews-count">{{ reviews.length }} review<span v-if="reviews.length !== 1">s</span></span>
      </div>
      <div v-if="reviews.length" class="reviews-list">
        <div v-for="review in reviews" :key="review.id" class="review">
          <div class="review-head">
            <div class="review-avatar">{{ review.user?.name?.slice(0, 1) || 'U' }}</div>
            <div>
              <strong>{{ review.user?.name }}</strong>
              <span>Rating: {{ review.rating }}/5</span>
            </div>
          </div>
          <p>{{ review.comment }}</p>
        </div>
      </div>
      <div v-else class="empty-state">
        <div class="empty-icon">
          <span class="material-symbols-outlined">reviews</span>
        </div>
        <strong>No reviews yet</strong>
        <p>Be the first to share how this product performs in daily use.</p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const ui = useUiStore();
const product = ref(null);
const reviews = ref([]);

const detailImageStyle = computed(() => ({
  backgroundImage: product.value?.image ? `url(${product.value.image})` : undefined,
}));

async function loadProduct() {
  const { data } = await api.get(`/products/${route.params.id}`);
  product.value = data;

  const reviewResponse = await api.get(`/products/${route.params.id}/reviews`);
  reviews.value = reviewResponse.data;
}

function ensureAuthenticated() {
  if (auth.isAuthenticated) return true;
  router.push({ name: 'login', query: { redirect: `/products/${route.params.id}` } });
  return false;
}

function syncActivity(type) {
  if (typeof ui.flashAction === 'function') {
    ui.flashAction(type);
  } else {
    ui.lastAction = type;
  }
  window.dispatchEvent(new CustomEvent('shop:sync-activity', { detail: { type } }));
}

async function addToCart() {
  if (!ensureAuthenticated()) return;
  await api.post('/cart', { product_id: product.value.id, quantity: 1 });
  ui.notify(`${product.value.name} added to cart`, 'success');
  syncActivity('cart');
}

async function addToWishlist() {
  if (!ensureAuthenticated()) return;
  await api.post('/wishlist', { product_id: product.value.id });
  ui.notify(`${product.value.name} saved to wishlist`, 'success');
  syncActivity('wishlist');
}

onMounted(loadProduct);
</script>

<style scoped>
.detail-page {
  display: grid;
  gap: 28px;
  width: min(1280px, calc(100vw - 64px));
  margin: 24px auto 56px;
}

.detail-card {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr);
  gap: 28px;
  padding: 24px;
  border: 1px solid rgba(214, 222, 235, 0.9);
  border-radius: 34px;
  background:
    radial-gradient(circle at top right, rgba(15, 138, 71, 0.08), transparent 18%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(248, 251, 255, 0.95));
  box-shadow: 0 20px 48px rgba(15, 23, 42, 0.08);
}

.detail-image-wrap {
  border-radius: 28px;
  overflow: hidden;
  min-height: 540px;
}

.detail-image {
  min-height: 540px;
  border-radius: 28px;
  background-size: cover;
  background-position: center;
  background-color: #eef3ff;
}

.detail-copy {
  display: grid;
  align-content: center;
  gap: 16px;
  padding: 8px 10px 8px 12px;
}

.detail-kicker-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.eyebrow {
  margin: 0;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2.4rem, 4.4vw, 4.2rem);
  line-height: 0.95;
  letter-spacing: -0.05em;
  color: #0d1e3b;
}

.lead {
  max-width: 58ch;
  font-size: 1.04rem;
  line-height: 1.65;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding: 8px 0 2px;
}

.price {
  margin: 0;
  font-size: clamp(2.2rem, 3vw, 3rem);
  font-weight: 900;
  color: #0a2e9a;
  letter-spacing: -0.04em;
}

.stock-chip {
  display: inline-flex;
  align-items: center;
  min-height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  background: #dff5ea;
  color: #0f5e43;
  font-size: 12px;
  font-weight: 800;
}

.stock-chip.low {
  background: #fff0d7;
  color: #9a5f10;
}

.action-row {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.primary-btn,
.ghost-btn {
  min-height: 50px;
  padding: 0 22px;
  border-radius: 16px;
  border: 1px solid transparent;
  font-weight: 800;
  cursor: pointer;
}

.primary-btn {
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
}

.ghost-btn {
  background: #fff;
  color: #18233f;
  border-color: #d6deeb;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.04);
}

.detail-points {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
  margin-top: 12px;
}

.detail-points > div {
  padding: 16px 18px;
  border-radius: 20px;
  border: 1px solid rgba(228, 235, 245, 0.98);
  background: linear-gradient(180deg, #f8fbff, #ffffff);
  box-shadow: 0 12px 26px rgba(15, 23, 42, 0.04);
}

.detail-points span {
  display: block;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.detail-points strong {
  display: block;
  margin-top: 6px;
  color: #0d1e3b;
}

.reviews-panel {
  display: grid;
  gap: 16px;
  padding: 8px 2px 0;
}

.reviews-head {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.reviews-count {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1px solid rgba(214, 222, 235, 0.95);
  background: rgba(255, 255, 255, 0.88);
  color: #2c3a61;
  font-size: 13px;
  font-weight: 800;
}

.reviews-list {
  display: grid;
  gap: 16px;
}

.review {
  padding: 18px 20px;
  border-radius: 22px;
  border: 1px solid rgba(214, 222, 235, 0.9);
  background: rgba(255, 255, 255, 0.98);
  box-shadow: 0 16px 34px rgba(15, 23, 42, 0.05);
}

.review-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.review-avatar {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
  font-weight: 800;
}

.review strong,
.review span {
  display: block;
}

.review span {
  color: #667085;
  margin-top: 4px;
}

.review p {
  margin: 0;
  line-height: 1.6;
}

.detail-badge {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(15, 138, 71, 0.1);
  color: #0f5e43;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.empty-state {
  display: grid;
  place-items: center;
  gap: 10px;
  padding: 24px;
  border: 1px dashed #cfd9ea;
  border-radius: 20px;
  color: #667085;
  background:
    radial-gradient(circle at top, rgba(37, 99, 235, 0.08), transparent 32%),
    #f8fbff;
}

.empty-icon {
  width: 64px;
  height: 64px;
  display: grid;
  place-items: center;
  border-radius: 999px;
  background: #dff5ea;
  color: #0f5e43;
}

.empty-icon .material-symbols-outlined {
  font-size: 28px;
}

.empty-state strong {
  color: #132a8b;
  font-size: 1.05rem;
}

.empty-state p {
  margin: 0;
  max-width: 44ch;
  line-height: 1.55;
  text-align: center;
}

@media (max-width: 980px) {
  .detail-card {
    grid-template-columns: 1fr;
  }

  .detail-image-wrap,
  .detail-image {
    min-height: 340px;
  }
}

@media (max-width: 640px) {
  .detail-page {
    width: min(100vw - 16px, 100%);
    margin: 16px auto 40px;
  }

  .detail-card {
    padding: 18px;
    gap: 18px;
    border-radius: 26px;
  }

  .detail-image-wrap,
  .detail-image {
    min-height: 260px;
    border-radius: 20px;
  }

  .detail-copy {
    padding: 2px 2px 0;
  }

  .detail-points {
    grid-template-columns: 1fr;
  }

  .primary-btn,
  .ghost-btn {
    width: 100%;
  }
}
</style>
