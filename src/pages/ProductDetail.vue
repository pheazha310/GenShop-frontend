<template>
  <div class="detail-page" v-if="product">
    <section class="detail-card">
      <div class="detail-image-wrap">
        <div class="detail-image" :style="detailImageStyle">
          <span v-if="!product.image" class="detail-image-placeholder">Product Image</span>
        </div>
      </div>

      <div class="detail-copy">
        <p class="eyebrow">{{ product.category?.name || 'Featured' }}</p>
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
      <SectionHeading kicker="Reviews" title="Customer Reviews" />
      <div v-if="reviews.length" class="reviews-list">
        <div v-for="review in reviews" :key="review.id" class="review">
          <strong>{{ review.user?.name }}</strong>
          <span>Rating: {{ review.rating }}/5</span>
          <p>{{ review.comment }}</p>
        </div>
      </div>
      <div v-else class="empty-state">
        No reviews yet for this product.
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

async function addToCart() {
  if (!ensureAuthenticated()) return;
  await api.post('/cart', { product_id: product.value.id, quantity: 1 });
  ui.notify(`${product.value.name} added to cart`, 'success');
}

async function addToWishlist() {
  if (!ensureAuthenticated()) return;
  await api.post('/wishlist', { product_id: product.value.id });
  ui.notify(`${product.value.name} saved to wishlist`, 'success');
}

onMounted(loadProduct);
</script>

<style scoped>
.detail-page {
  display: grid;
  gap: 22px;
}

.detail-card {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr);
  gap: 18px;
  padding: 18px;
  border: 1px solid #d6deeb;
  border-radius: 28px;
  background:
    radial-gradient(circle at top right, rgba(15, 138, 71, 0.08), transparent 18%),
    rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.detail-image-wrap {
  border-radius: 24px;
  overflow: hidden;
  min-height: 420px;
}

.detail-image {
  min-height: 420px;
  border-radius: 24px;
  background-size: cover;
  background-position: center;
}

.detail-copy {
  display: grid;
  align-content: center;
  gap: 12px;
  padding: 8px 8px 8px 10px;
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
  font-size: clamp(2rem, 3.8vw, 3.5rem);
  line-height: 1;
  color: #0d1e3b;
}

.lead {
  max-width: 56ch;
}

.price-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.price {
  margin: 0;
  font-size: 2rem;
  font-weight: 900;
  color: #0a2e9a;
}

.stock-chip {
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  padding: 0 12px;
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
  margin-top: 6px;
}

.primary-btn,
.ghost-btn {
  min-height: 46px;
  padding: 0 18px;
  border-radius: 14px;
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
}

.detail-points {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 10px;
}

.detail-points > div {
  padding: 14px;
  border-radius: 18px;
  border: 1px solid #e4ebf5;
  background: #f8fbff;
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
  gap: 14px;
}

.reviews-list {
  display: grid;
  gap: 14px;
}

.review {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.review strong,
.review span {
  display: block;
}

.review span {
  color: #667085;
  margin: 4px 0 10px;
}

.empty-state {
  padding: 18px;
  border: 1px dashed #cfd9ea;
  border-radius: 18px;
  color: #667085;
  background: #f8fbff;
}

@media (max-width: 980px) {
  .detail-card {
    grid-template-columns: 1fr;
  }

  .detail-image-wrap,
  .detail-image {
    min-height: 300px;
  }
}

@media (max-width: 640px) {
  .detail-points {
    grid-template-columns: 1fr;
  }
}
</style>
