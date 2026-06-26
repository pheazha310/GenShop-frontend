<template>
  <div class="page-shell">
    <SectionHeading kicker="History" title="Orders" subtitle="Your own orders only." />

    <div class="page-grid">
      <section class="panel main-panel">
        <div class="panel-head">
          <h3>{{ orders.length }} order<span v-if="orders.length !== 1">s</span></h3>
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
          <div class="empty-icon">⌁</div>
          <h3>No orders yet</h3>
          <p>Once you complete checkout, your order history will appear here.</p>
          <RouterLink class="primary-btn" to="/products">Start shopping</RouterLink>
        </div>
      </section>

      <aside class="panel side-panel">
        <div class="side-stat">
          <span>Total orders</span>
          <strong>{{ orders.length }}</strong>
        </div>
        <div class="side-stat">
          <span>Latest status</span>
          <strong>{{ orders[0]?.status || 'N/A' }}</strong>
        </div>
        <RouterLink class="primary-btn full" to="/products">Browse catalog</RouterLink>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';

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
  gap: 20px;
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
</style>
