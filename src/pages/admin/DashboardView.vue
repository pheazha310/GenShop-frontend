<template>
  <AdminShell>
    <section class="page-head">
      <div>
        <p class="eyebrow">Overview</p>
        <h2>Dashboard</h2>
        <p class="lede">A live summary of sales, catalog size, customers, and recent activity.</p>
      </div>
      <button class="ghost-btn" type="button" @click="loadDashboard">Refresh</button>
    </section>

    <section class="stats-grid">
      <article v-for="card in statCards" :key="card.label" class="stat-card">
        <span class="stat-label">{{ card.label }}</span>
        <strong class="stat-value">{{ card.value }}</strong>
        <span class="stat-note">{{ card.note }}</span>
      </article>
    </section>

    <section class="panel-grid">
      <article class="panel chart-panel">
        <div class="panel-head">
          <h3>Sales Trend</h3>
          <span class="muted">Monthly totals</span>
        </div>

        <svg viewBox="0 0 720 260" class="chart" preserveAspectRatio="none" aria-label="Sales chart">
          <defs>
            <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stop-color="#0a3aa0" stop-opacity="0.2" />
              <stop offset="100%" stop-color="#0a3aa0" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path :d="areaPath" fill="url(#salesFill)" />
          <path :d="thisYearPath" fill="none" stroke="#0a3aa0" stroke-width="3" stroke-linecap="round" />
          <path :d="lastYearPath" fill="none" stroke="#b7c3d9" stroke-dasharray="6 5" stroke-width="2.5" stroke-linecap="round" />
          <g v-for="point in thisYearPoints" :key="`${point.x}-${point.y}`">
            <circle :cx="point.x" :cy="point.y" r="4" fill="#fff" stroke="#0a3aa0" stroke-width="2.5" />
          </g>
        </svg>
      </article>

      <article class="panel">
        <div class="panel-head">
          <h3>Top Categories</h3>
          <span class="muted">By product count</span>
        </div>

        <div class="rank-list">
          <div v-for="category in dashboard.topCategories" :key="category.id" class="rank-item">
            <div class="rank-top">
              <strong>{{ category.name }}</strong>
              <span>{{ category.percent }}%</span>
            </div>
            <div class="rank-bar">
              <div class="rank-fill" :style="{ width: `${category.percent}%` }"></div>
            </div>
          </div>
        </div>
      </article>
    </section>

    <article class="panel">
      <div class="panel-head">
        <h3>Recent Orders</h3>
        <RouterLink to="/admin/orders">View all</RouterLink>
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
            <tr v-for="order in dashboard.recentOrders" :key="order.id">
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
  </AdminShell>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue';
import api from '../../services/api';
import AdminShell from '../../components/admin/AdminShell.vue';

const dashboard = ref({
  metrics: {},
  sales: { thisYear: [], lastYear: [] },
  topCategories: [],
  recentOrders: [],
  statusCounts: {},
});

const chartWidth = 720;
const chartHeight = 220;
const step = chartWidth / 11;

const maxSales = computed(() => {
  const values = [...dashboard.value.sales.thisYear, ...dashboard.value.sales.lastYear].map(Number);
  return Math.max(1, ...values);
});

function buildPoint(value, index, maxValue) {
  const x = index * step;
  const y = chartHeight - (Number(value || 0) / maxValue) * (chartHeight - 18);
  return { x, y };
}

const thisYearPoints = computed(() =>
  dashboard.value.sales.thisYear.map((value, index) => buildPoint(value, index, maxSales.value)),
);
const lastYearPoints = computed(() =>
  dashboard.value.sales.lastYear.map((value, index) => buildPoint(value, index, maxSales.value)),
);
const thisYearPath = computed(() =>
  thisYearPoints.value.map((point, index) => `${index === 0 ? 'M' : 'L'}${Math.round(point.x)},${Math.round(point.y)}`).join(' '),
);
const lastYearPath = computed(() =>
  lastYearPoints.value.map((point, index) => `${index === 0 ? 'M' : 'L'}${Math.round(point.x)},${Math.round(point.y)}`).join(' '),
);
const areaPath = computed(() => {
  if (!thisYearPoints.value.length) return '';
  const last = thisYearPoints.value[thisYearPoints.value.length - 1];
  const first = thisYearPoints.value[0];
  return `${thisYearPath.value} L${Math.round(last.x)},${chartHeight} L${Math.round(first.x)},${chartHeight} Z`;
});

const statCards = computed(() => [
  {
    label: 'Total Sales',
    value: `$${Number(dashboard.value.metrics.totalSales || 0).toFixed(2)}`,
    note: 'Completed and processing orders',
  },
  { label: 'Total Orders', value: dashboard.value.metrics.totalOrders ?? 0, note: 'All placed orders' },
  { label: 'Products', value: dashboard.value.metrics.totalProducts ?? 0, note: 'Catalog items' },
  { label: 'Customers', value: dashboard.value.metrics.totalCustomers ?? 0, note: 'Registered users' },
]);

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

async function loadDashboard() {
  const { data } = await api.get('/admin/dashboard');
  dashboard.value = data;
}

onMounted(loadDashboard);
</script>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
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
  line-height: 1.05;
  color: #0a2e9a;
}

.lede {
  margin: 8px 0 0;
  color: #667085;
}

.ghost-btn {
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid #d6deeb;
  background: #fff;
  color: #18233f;
  font-weight: 700;
}

.stats-grid,
.panel-grid {
  display: grid;
  gap: 18px;
}

.stats-grid {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 18px;
}

.stat-card,
.panel {
  padding: 24px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.stat-label {
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.stat-value {
  display: block;
  margin-top: 12px;
  font-size: 34px;
  line-height: 1;
  color: #0d1e3b;
}

.stat-note,
.muted {
  color: #667085;
}

.panel-grid {
  grid-template-columns: minmax(0, 2fr) minmax(320px, 1fr);
  margin-bottom: 18px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
}

.panel-head h3 {
  margin: 0;
  color: #0a2e9a;
  font-size: 22px;
}

.panel-head a {
  color: #0a3aa0;
  font-weight: 700;
}

.chart {
  width: 100%;
  height: 300px;
}

.rank-list {
  display: grid;
  gap: 16px;
}

.rank-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.rank-bar {
  height: 10px;
  margin-top: 8px;
  overflow: hidden;
  background: #d9e5fa;
}

.rank-fill {
  height: 100%;
  background: #0a3aa0;
}

.table-wrap {
  overflow-x: auto;
  border-top: 1px solid #d6deeb;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  padding: 16px 18px;
  text-align: left;
  color: #667085;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  background: #eef3ff;
}

td {
  padding: 18px;
  border-bottom: 1px solid #e4ebf5;
}

.status {
  display: inline-flex;
  align-items: center;
  padding: 5px 10px;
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

@media (max-width: 1180px) {
  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .panel-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .page-head {
    align-items: stretch;
    flex-direction: column;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
