<template>
  <article class="product-card">
    <div class="thumb" :style="thumbStyle">
      <button class="card-fav" type="button" aria-label="Save product" @click="addToWishlist">
        <span class="material-symbols-outlined">favorite</span>
      </button>
    </div>
    <div class="card-body">
      <div class="card-meta">
        <span class="category-chip">{{ product.category?.name || product.category || 'Featured' }}</span>
        <span class="rating-chip">
          <span class="material-symbols-outlined">star</span>
          {{ rating }}
          <span v-if="reviewCount" class="rating-count">({{ reviewCount }})</span>
        </span>
      </div>
      <h3>{{ product.name }}</h3>
      <p class="muted">{{ product.description }}</p>
      <div class="card-footer">
        <strong class="price">${{ Number(product.price).toFixed(2) }}</strong>
        <div class="card-actions">
          <RouterLink class="view-link" :to="`/products/${product.id}`" aria-label="View product">
            View
          </RouterLink>
          <button class="cart-link" type="button" aria-label="Add to cart" @click="addToCart">
            <span class="material-symbols-outlined">add_shopping_cart</span>
          </button>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

const auth = useAuthStore();
const router = useRouter();
const ui = useUiStore();
const displayImage = computed(() => props.product.image || props.product.images?.[0]?.path || '');
const rating = computed(() => Number(props.product.reviews_avg_rating ?? 0).toFixed(1));
const reviewCount = computed(() => Number(props.product.reviews_count || 0));

const thumbStyle = computed(() => ({
  backgroundImage: displayImage.value
    ? `linear-gradient(180deg, rgba(255,255,255,0.06), rgba(21,29,42,0.06)), url(${displayImage.value})`
    : undefined,
  backgroundSize: 'cover',
  backgroundPosition: 'center',
}));

function ensureAuthenticated() {
  if (auth.isAuthenticated) return true;
  router.push({ name: 'login', query: { redirect: `/products/${props.product.id}` } });
  return false;
}

async function addToCart() {
  if (!ensureAuthenticated()) return;
  await api.post('/cart', { product_id: props.product.id, quantity: 1 });
  ui.notify(`${props.product.name} added to cart`, 'success');
}

async function addToWishlist() {
  if (!ensureAuthenticated()) return;
  await api.post('/wishlist', { product_id: props.product.id });
  ui.notify(`${props.product.name} saved to wishlist`, 'success');
}
</script>

<style scoped>
.product-card {
  overflow: hidden;
  border-radius: 20px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
}

.product-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.08);
}

.thumb {
  position: relative;
  min-height: 220px;
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.88), rgba(236, 241, 249, 0.95) 42%, rgba(219, 226, 239, 0.96) 100%);
  background-size: cover;
  background-position: center;
  overflow: hidden;
}

.thumb::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.06), rgba(21, 29, 42, 0.04));
  pointer-events: none;
}

.card-fav {
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid rgba(175, 184, 204, 0.82);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
  color: #20283e;
  cursor: pointer;
}

.card-body {
  display: grid;
  gap: 10px;
  padding: 16px;
}

.card-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.category-chip,
.rating-chip {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #eef3ff;
  color: #0a2e9a;
  font-size: 12px;
  font-weight: 800;
}

.rating-chip {
  gap: 4px;
}

.rating-count {
  color: #667085;
  font-weight: 700;
}

h3 {
  margin: 0;
  color: #0d1e3b;
  font-size: 18px;
}

.muted {
  margin: 0;
  color: #667085;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 4px;
}

.price {
  font-size: 1.2rem;
  color: #0a2e9a;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.view-link,
.cart-link {
  display: inline-grid;
  place-items: center;
  min-height: 36px;
  padding: 0 12px;
  border: 1px solid #d6deeb;
  border-radius: 999px;
  background: #fff;
  color: #18233f;
  font-weight: 800;
}

.cart-link {
  width: 40px;
  padding: 0;
  color: #0a3aa0;
  cursor: pointer;
}

.view-link:hover,
.cart-link:hover {
  background: #f3f7ff;
}
</style>
