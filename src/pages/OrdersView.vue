<template>
  <div class="page-shell">
    <section class="page-hero page-hero-orders">
      <div class="hero-copy">
        <p class="eyebrow">History</p>
        <h1>Orders</h1>
        <p class="hero-description">
          Your own orders only. Review purchase history, check statuses, and revisit items you have already bought.
        </p>
        <div class="hero-pills">
          <span>{{ orders.length }} order<span v-if="orders.length !== 1">s</span></span>
          <span>Private to your account</span>
        </div>
      </div>
      <div class="hero-aside">
        <div class="hero-aside-card hero-aside-card-orders">
          <span class="hero-aside-label">Latest status</span>
          <strong>{{ orders[0]?.status || 'N/A' }}</strong>
          <p>Track the newest order without opening the full history.</p>
        </div>
        <RouterLink class="primary-btn hero-action" to="/products">Shop again</RouterLink>
      </div>
    </section>

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">Purchase log</span>
            <h3>Recent orders</h3>
          </div>
          <RouterLink class="ghost-link" to="/products">Shop again</RouterLink>
        </div>

        <div v-if="orders.length" class="order-list">
          <article v-for="order in orders" :key="order.id" class="order-card">
            <div class="order-card-top">
              <div>
                <strong>Order #{{ order.id }}</strong>
                <p class="muted">{{ formatDate(order.created_at) }}</p>
              </div>
              <span class="status" :class="order.status">{{ order.status }}</span>
            </div>

            <div class="order-summary">
              <div>
                <span class="summary-label">Total</span>
                <strong>${{ Number(order.total_amount).toFixed(2) }}</strong>
              </div>
              <div>
                <span class="summary-label">Items</span>
                <strong>{{ order.items?.length || 0 }}</strong>
              </div>
            </div>

            <div class="order-items">
              <span v-for="item in (order.items || []).slice(0, 3)" :key="item.id" class="item-pill">
                {{ item.product?.name }}
              </span>
              <span v-if="(order.items || []).length > 3" class="item-pill muted-pill">
                +{{ order.items.length - 3 }} more
              </span>
            </div>
          </article>
        </div>

        <div v-else class="empty-state">
          <div class="empty-icon">
            <span class="material-symbols-outlined">inventory_2</span>
          </div>
          <h3>No orders yet</h3>
          <p>Once you complete checkout, your order history will appear here.</p>
          <RouterLink class="primary-btn" to="/products">Start shopping</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="side-stat highlight">
          <span>Total orders</span>
          <strong>{{ orders.length }}</strong>
          <p>All purchases that belong to this account.</p>
        </div>
        <div class="side-stat">
          <span>Latest status</span>
          <strong>{{ orders[0]?.status || 'N/A' }}</strong>
          <p>Use this to see the latest fulfillment state.</p>
        </div>
        <RouterLink class="primary-btn full" to="/products">Browse catalog</RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';

const orders = ref([]);

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

onMounted(async () => {
  const { data } = await api.get('/orders');
  orders.value = data;
});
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
  grid-template-columns: minmax(0, 1.4fr) 280px;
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

.order-list {
  display: grid;
  gap: 14px;
}

.order-card {
  display: grid;
  gap: 14px;
  padding: 18px;
  border: 1px solid #e4ebf5;
  background: #fff;
}

.order-card-top,
.order-summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.muted {
  color: #667085;
}

.status {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #f8d8d3;
  color: #be3a2b;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

.status.completed,
.status.processing {
  background: #dff5ea;
  color: #0f5e43;
}

.status.pending {
  background: #fff0d7;
  color: #9a5f10;
}

.status.cancelled {
  background: #f8d8d3;
  color: #be3a2b;
}

.summary-label {
  display: block;
  margin-bottom: 4px;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.order-items {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.item-pill {
  padding: 8px 12px;
  border-radius: 999px;
  background: #eef3ff;
  color: #0a2e9a;
  font-weight: 700;
}

.muted-pill {
  background: #f1f4f8;
  color: #667085;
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
  background: #dbe8ff;
  color: #0a3aa0;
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

.primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 14px;
  background: #0a3aa0;
  color: #fff;
  font-weight: 700;
}

.full {
  width: 100%;
}

@media (max-width: 980px) {
  .page-grid {
    grid-template-columns: 1fr;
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
    radial-gradient(circle at top right, rgba(37, 99, 235, 0.12), transparent 30%),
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

.order-card {
  border-radius: 20px;
  border-color: rgba(228, 235, 245, 0.98);
}

.status {
  letter-spacing: 0.04em;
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
    radial-gradient(circle at top, rgba(37, 99, 235, 0.08), transparent 32%),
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
