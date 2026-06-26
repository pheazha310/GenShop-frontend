<template>
  <div class="page-shell">
    <SectionHeading kicker="Purchase" title="Cart" subtitle="Manage quantities before checkout." />

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <h3>{{ items.length }} item<span v-if="items.length !== 1">s</span></h3>
          <button class="ghost-btn" type="button" @click="loadItems">Refresh</button>
        </div>

        <div v-if="items.length" class="cart-list">
          <article v-for="item in items" :key="item.id" class="cart-card">
            <div class="thumb" :style="thumbStyle(item.product)">
              <span v-if="!thumbStyle(item.product).backgroundImage">{{ item.product?.name?.slice(0, 1) }}</span>
            </div>
            <div class="cart-copy">
              <strong>{{ item.product?.name }}</strong>
              <p class="muted">{{ item.product?.category?.name || 'Product' }}</p>
              <span class="price">${{ Number(item.product?.price || 0).toFixed(2) }}</span>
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
          <div class="empty-icon">🛒</div>
          <h3>Your cart is empty</h3>
          <p>Add products from the catalog, then adjust quantity here before checkout.</p>
          <RouterLink class="primary-btn" to="/products">Browse products</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <h3>Order summary</h3>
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
        <RouterLink class="primary-btn full" to="/checkout">Go to Checkout</RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';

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
</style>
