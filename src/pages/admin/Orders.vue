<template>
  <AdminShell>
    <section class="page-head">
      <div>
        <p class="eyebrow">Operations</p>
        <h2>View Orders</h2>
        <p class="lede">Browse order history and inspect each order's line items.</p>
      </div>
    </section>

    <section class="layout">
      <article class="panel">
        <div class="panel-head">
          <h3>Orders</h3>
          <button class="ghost-btn" type="button" @click="loadOrders">Refresh</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in orders" :key="order.id" :class="{ selected: selectedOrder?.id === order.id }" @click="openOrder(order)">
                <td>#{{ order.id }}</td>
                <td>{{ order.user?.name || 'Guest' }}</td>
                <td>${{ Number(order.total_amount || 0).toFixed(2) }}</td>
                <td><span class="status" :class="order.status">{{ order.status }}</span></td>
                <td>{{ formatDate(order.created_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>

      <article class="panel detail-panel">
        <template v-if="selectedOrder">
          <div class="panel-head">
            <h3>Order #{{ selectedOrder.id }}</h3>
            <span class="status" :class="selectedOrder.status">{{ selectedOrder.status }}</span>
          </div>

          <div class="detail-grid">
            <div>
              <p class="label">Customer</p>
              <strong>{{ selectedOrder.user?.name || '-' }}</strong>
              <p class="muted">{{ selectedOrder.user?.email || '-' }}</p>
            </div>
            <div>
              <p class="label">Total</p>
              <strong>${{ Number(selectedOrder.total_amount || 0).toFixed(2) }}</strong>
            </div>
            <div>
              <p class="label">Shipping Name</p>
              <strong>{{ selectedOrder.shipping_name }}</strong>
            </div>
            <div>
              <p class="label">Phone</p>
              <strong>{{ selectedOrder.shipping_phone }}</strong>
            </div>
            <div class="span-2">
              <p class="label">Address</p>
              <strong>{{ selectedOrder.shipping_address }}</strong>
            </div>
            <div v-if="selectedOrder.notes" class="span-2">
              <p class="label">Notes</p>
              <strong>{{ selectedOrder.notes }}</strong>
            </div>
          </div>

          <div class="items-head">
            <h4>Items</h4>
          </div>
          <div class="items">
            <div v-for="item in selectedOrder.items" :key="item.id" class="item-row">
              <div>
                <strong>{{ item.product?.name || 'Product' }}</strong>
                <p class="muted">Qty {{ item.quantity }} x ${{ Number(item.price || 0).toFixed(2) }}</p>
              </div>
              <strong>${{ Number(item.quantity * item.price).toFixed(2) }}</strong>
            </div>
          </div>
        </template>

        <p v-else class="empty-state">Select an order to view details.</p>
      </article>
    </section>
  </AdminShell>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../../services/api';
import AdminShell from '../../components/admin/AdminShell.vue';

const orders = ref([]);
const selectedOrder = ref(null);

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

async function loadOrders() {
  const { data } = await api.get('/admin/orders', { params: { per_page: 100 } });
  orders.value = data.data || [];
  if (!selectedOrder.value && orders.value.length) {
    await openOrder(orders.value[0]);
  }
}

async function openOrder(order) {
  const { data } = await api.get(`/admin/orders/${order.id}`);
  selectedOrder.value = data;
}

onMounted(loadOrders);
</script>

<style scoped>
.page-head {
  margin-bottom: 22px;
}

.eyebrow {
  margin: 0 0 8px;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  font-size: 34px;
  color: #0a2e9a;
}

.lede,
.muted,
.empty-state {
  color: #667085;
}

.layout {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 0.85fr);
  gap: 18px;
}

.panel {
  padding: 24px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.panel-head h3,
.items-head h4 {
  margin: 0;
  color: #0a2e9a;
}

.ghost-btn {
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid #d6deeb;
  background: #fff;
  color: #18233f;
  font-weight: 700;
}

.table-wrap {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead th {
  padding: 16px 18px;
  text-align: left;
  color: #667085;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: #eef3ff;
}

tbody tr {
  cursor: pointer;
}

tbody tr.selected {
  background: #f2f7ff;
}

td {
  padding: 18px;
  border-bottom: 1px solid #e4ebf5;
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

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.span-2 {
  grid-column: 1 / -1;
}

.label {
  margin: 0 0 4px;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.items-head {
  margin-top: 22px;
}

.items {
  display: grid;
  gap: 12px;
  margin-top: 12px;
}

.item-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-top: 1px solid #e4ebf5;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
