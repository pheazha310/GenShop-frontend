<template>
  <div class="page-shell">
    <section class="page-hero page-hero-cart">
      <div class="hero-copy">
        <p class="eyebrow">Purchase</p>
        <h1>Cart</h1>
        <p class="hero-description">
          Manage quantities before checkout. Review what is in your cart and adjust the totals before you place the
          order.
        </p>
        <div class="hero-pills">
          <span>{{ itemCount }} item<span v-if="itemCount !== 1">s</span></span>
          <span>Subtotal ${{ subtotal.toFixed(2) }}</span>
        </div>
      </div>
      <div class="hero-aside">
        <div class="hero-aside-card hero-aside-card-cart">
          <span class="hero-aside-label">Checkout ready</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
          <p>{{ itemCount }} items are ready to continue to checkout.</p>
        </div>
        <RouterLink class="primary-btn hero-action" to="/checkout">Go to checkout</RouterLink>
      </div>
    </section>

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">Order prep</span>
            <h3>Cart items</h3>
          </div>
          <button class="ghost-btn" type="button" @click="loadItems">Refresh</button>
        </div>

        <div v-if="items.length" class="cart-list">
          <article v-for="item in items" :key="item.id" class="cart-card">
            <div class="thumb" :style="thumbStyle(item.product)">
              <span v-if="!thumbStyle(item.product).backgroundImage">{{ item.product?.name?.slice(0, 1) }}</span>
            </div>
            <div class="cart-copy">
              <div class="cart-copy-head">
                <strong>{{ item.product?.name }}</strong>
                <span class="price">${{ Number(item.product?.price || 0).toFixed(2) }}</span>
              </div>
              <p class="muted">{{ item.product?.category?.name || 'Product' }}</p>
              <div class="cart-meta">
                <span class="meta-pill">Ready to buy</span>
                <span class="meta-pill muted-pill">Adjust quantity anytime</span>
              </div>
            </div>
            <div class="cart-controls">
              <div class="qty-stepper">
                <button class="step-btn" type="button" @click="updateQuantity(item, item.quantity - 1)">-</button>
                <span>{{ item.quantity }}</span>
                <button class="step-btn" type="button" @click="updateQuantity(item, item.quantity + 1)">+</button>
              </div>
              <button class="ghost-btn danger" type="button" @click="removeItem(item.id)">Remove</button>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">
            <span class="material-symbols-outlined">shopping_cart</span>
          </div>
          <h3>Your cart is empty</h3>
          <p>Add products from the catalog, then adjust quantity here before checkout.</p>
          <RouterLink class="primary-btn" to="/products">Browse products</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="summary-head">
          <div>
            <span class="panel-kicker">Checkout</span>
            <h3>Order summary</h3>
          </div>
          <span class="summary-badge">{{ itemCount }} item<span v-if="itemCount !== 1">s</span></span>
        </div>
        <div class="summary-row">
          <span>Items</span>
          <strong>{{ itemCount }}</strong>
        </div>
        <div class="summary-row">
          <span>Subtotal</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <strong>Calculated at checkout</strong>
        </div>
        <div class="summary-total">
          <span>Total</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
        </div>
        <p class="summary-note">Shipping is calculated during checkout after you confirm the address.</p>
        <RouterLink class="primary-btn full" to="/checkout">Go to Checkout</RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api from '../services/api';

const items = ref([]);

const itemCount = computed(() => items.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
const subtotal = computed(() =>
  items.value.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.product?.price || 0), 0),
);

async function loadItems() {
  const { data } = await api.get('/cart');
  items.value = data;
}

async function updateQuantity(item, quantity) {
  if (quantity < 1) return;
  await api.put(`/cart/${item.id}`, { quantity });
  await loadItems();
}

async function removeItem(id) {
  await api.delete(`/cart/${id}`);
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
.side-panel h3,
.empty-state h3 {
  margin: 0;
  color: #0a2e9a;
}

.cart-list {
  display: grid;
  gap: 14px;
}

.cart-card {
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

.cart-copy strong {
  display: block;
  font-size: 16px;
}

.muted {
  color: #667085;
}

.price {
  display: inline-block;
  margin-top: 6px;
  font-weight: 800;
}

.cart-controls {
  display: grid;
  gap: 10px;
  justify-items: end;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border: 1px solid #d6deeb;
  background: #f8fbff;
}

.step-btn,
.ghost-btn,
.primary-btn {
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid transparent;
  font-weight: 700;
  cursor: pointer;
}

.step-btn {
  width: 34px;
  height: 34px;
  padding: 0;
  border-radius: 10px;
  background: #0a3aa0;
  color: #fff;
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

.summary-row,
.summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-row {
  padding: 10px 0;
  border-bottom: 1px solid #e4ebf5;
  color: #667085;
}

.summary-total {
  padding-top: 8px;
  margin-top: 8px;
  font-size: 18px;
  font-weight: 800;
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
  .cart-card {
    grid-template-columns: 1fr;
  }

  .cart-controls {
    justify-items: stretch;
  }
}

.page-hero {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  gap: 28px;
  padding: 36px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 24px;
  background:
    radial-gradient(circle at top right, rgba(13, 58, 176, 0.12), transparent 30%),
    linear-gradient(180deg, rgba(245, 248, 255, 0.96), rgba(255, 255, 255, 0.86));
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.06);
}

.hero-copy {
  display: grid;
  gap: 16px;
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
  gap: 10px;
}

.hero-pills span,
.meta-pill,
.summary-badge {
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
.summary-note,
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

.panel-head > div,
.summary-head > div {
  display: grid;
  gap: 2px;
}

.panel-head h3,
.summary-head h3,
.empty-state h3 {
  margin: 4px 0 0;
  color: #0a2e9a;
}

.cart-card {
  border-radius: 20px;
  border-color: rgba(228, 235, 245, 0.98);
}

.cart-copy {
  min-width: 0;
}

.cart-copy-head {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: 12px;
}

.cart-copy strong {
  color: #132a8b;
}

.cart-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.qty-stepper {
  border-radius: 14px;
  border-color: rgba(214, 222, 235, 0.95);
  background: rgba(248, 251, 255, 0.92);
}

.step-btn {
  border-radius: 10px;
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
}

.price {
  color: #173a8f;
  font-weight: 800;
}

.ghost-btn {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.92);
}

.primary-btn {
  border-radius: 999px;
  background: linear-gradient(135deg, #0a3aa0, #173a8f);
  color: #fff;
  box-shadow: 0 14px 30px rgba(16, 46, 138, 0.22);
}

.empty-state {
  border-radius: 24px;
  border-color: #cfd9ea;
  background:
    radial-gradient(circle at top, rgba(13, 58, 176, 0.08), transparent 32%),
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

.summary-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.summary-row,
.summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-row {
  padding: 10px 0;
  border-bottom: 1px solid #e4ebf5;
  color: #667085;
}

.summary-total {
  padding-top: 8px;
  margin-top: 8px;
  font-size: 18px;
  font-weight: 800;
  color: #0d1e3b;
}

.summary-note {
  margin: 0;
  font-size: 14px;
  line-height: 1.5;
}

.full {
  width: 100%;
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
