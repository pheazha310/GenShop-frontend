<template>
  <AdminShell>
    <section class="hero-card">
      <div class="hero-copy">
        <p class="eyebrow">Overview</p>
        <h2>Dashboard</h2>
        <p class="lede">
          A live view of revenue, catalog health, customer growth, and recent commerce activity.
        </p>
        <div class="hero-actions">
          <button class="primary-btn" type="button" @click="loadDashboard">Refresh dashboard</button>
          <RouterLink class="ghost-btn" to="/admin/orders">Review orders</RouterLink>
        </div>
      </div>

      <div class="hero-metrics">
        <div class="metric-badge">
          <span>Sales</span>
          <strong>${{ Number(dashboard.metrics.totalSales || 0).toFixed(2) }}</strong>
        </div>
        <div class="metric-badge accent">
          <span>Orders</span>
          <strong>{{ dashboard.metrics.totalOrders ?? 0 }}</strong>
        </div>
        <div class="metric-badge">
          <span>Products</span>
          <strong>{{ dashboard.metrics.totalProducts ?? 0 }}</strong>
        </div>
        <div class="metric-badge">
          <span>Customers</span>
          <strong>{{ dashboard.metrics.totalCustomers ?? 0 }}</strong>
        </div>
      </div>
    </section>

    <section class="stats-grid">
      <article v-for="card in statCards" :key="card.label" class="stat-card">
        <div class="stat-top">
          <span class="stat-label">{{ card.label }}</span>
          <span class="stat-badge">{{ card.badge }}</span>
        </div>
        <strong class="stat-value">{{ card.value }}</strong>
        <span class="stat-note">{{ card.note }}</span>
      </article>
    </section>

    <section class="content-grid">
      <article class="panel chart-panel">
        <div class="panel-head">
          <div>
            <p class="panel-kicker">Sales trend</p>
            <h3>Monthly performance</h3>
          </div>
          <div class="legend">
            <span class="legend-item"><i class="dot blue"></i> This year</span>
            <span class="legend-item"><i class="dot muted"></i> Last year</span>
          </div>
        </div>

        <div class="chart-stage">
          <svg viewBox="0 0 720 300" class="chart" preserveAspectRatio="none" aria-label="Sales chart">
            <defs>
              <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.22" />
                <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
              </linearGradient>
            </defs>

            <g class="gridlines">
              <line v-for="line in gridlines" :key="line.y" :x1="chartPadding.left" :x2="chartWidth - chartPadding.right" :y1="line.y" :y2="line.y" stroke="#e4ebf5" stroke-width="1" />
            </g>

            <path :d="areaPath" fill="url(#salesFill)" />
            <path :d="thisYearPath" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <path :d="lastYearPath" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="7 5" stroke-linecap="round" stroke-linejoin="round" />

            <g class="data-points">
              <g v-for="point in thisYearPoints" :key="`ty-${point.x}-${point.y}`">
                <circle :cx="point.x" :cy="point.y" r="5" fill="var(--primary)" />
                <circle :cx="point.x" :cy="point.y" r="9" fill="var(--primary)" fill-opacity="0.15" class="pulse" />
              </g>
              <g v-for="point in lastYearPoints" :key="`ly-${point.x}-${point.y}`">
                <circle :cx="point.x" :cy="point.y" r="4" fill="var(--muted)" />
              </g>
            </g>

            <g class="axis-labels" font-size="11" fill="var(--muted)" font-weight="600" text-anchor="middle">
              <text v-for="(label, index) in monthLabels" :key="label" :x="chartPadding.left + index * step" y="270">{{ label }}</text>
            </g>

            <path :d="areaPath" fill="url(#salesFill)" />
            <path :d="thisYearPath" fill="none" stroke="var(--primary)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <path :d="lastYearPath" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="7 5" stroke-linecap="round" stroke-linejoin="round" />

            <g class="data-points">
              <g v-for="point in thisYearPoints" :key="`ty-${point.x}-${point.y}`">
                <circle :cx="point.x" :cy="point.y" r="5" fill="var(--primary)" />
                <circle :cx="point.x" :cy="point.y" r="9" fill="var(--primary)" fill-opacity="0.15" class="pulse" />
              </g>
              <g v-for="point in lastYearPoints" :key="`ly-${point.x}-${point.y}`">
                <circle :cx="point.x" :cy="point.y" r="4" fill="var(--muted)" />
              </g>
            </g>

            <g class="axis-labels" font-size="11" fill="var(--muted)" font-weight="600" text-anchor="middle">
              <text v-for="(label, index) in monthLabels" :key="label" :x="index * step + (step === 66 ? 6 : 0)" y="270">{{ label }}</text>
            </g>
          </svg>
        </div>
      </article>

      <aside class="panel side-panel">
        <div class="panel-head">
          <div>
            <p class="panel-kicker">Pulse</p>
            <h3>Activity snapshot</h3>
          </div>
        </div>

        <div class="status-stack">
          <div v-for="item in statusCards" :key="item.label" class="status-row">
            <div>
              <span class="status-label">{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
            <span class="status-chip" :class="item.variant">{{ item.note }}</span>
          </div>
        </div>

        <div class="mini-summary">
          <div>
            <span>Top category</span>
            <strong>{{ dashboard.topCategories[0]?.name || 'N/A' }}</strong>
          </div>
          <div>
            <span>Latest order</span>
            <strong>#{{ dashboard.recentOrders[0]?.id || '—' }}</strong>
          </div>
        </div>
      </aside>
    </section>

    <section class="lower-grid">
      <article class="panel">
        <div class="panel-head">
          <div>
            <p class="panel-kicker">Catalog mix</p>
            <h3>Top categories</h3>
          </div>
          <RouterLink to="/admin/categories">Manage</RouterLink>
        </div>

        <div class="category-list">
          <div v-for="category in dashboard.topCategories" :key="category.id" class="category-row">
            <div class="category-meta">
              <strong>{{ category.name }}</strong>
              <span>{{ category.product_count }} products</span>
            </div>
            <div class="category-track">
              <div class="category-fill" :style="{ width: `${category.percent}%` }"></div>
            </div>
            <span class="category-percent">{{ category.percent }}%</span>
          </div>
        </div>
      </article>

      <article class="panel">
        <div class="panel-head">
          <div>
            <p class="panel-kicker">Recent orders</p>
            <h3>Latest activity</h3>
          </div>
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
                <td><strong>#{{ order.id }}</strong></td>
                <td>{{ order.user?.name || 'Guest' }}</td>
                <td>${{ Number(order.total_amount || 0).toFixed(2) }}</td>
                <td><span class="status" :class="order.status">{{ order.status }}</span></td>
                <td>{{ formatDate(order.created_at) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </section>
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

const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const chartWidth = 720;
const chartHeight = 260;
const chartPadding = { top: 30, right: 20, bottom: 50, left: 50 };
const innerWidth = chartWidth - chartPadding.left - chartPadding.right;
const innerHeight = chartHeight - chartPadding.top - chartPadding.bottom;
const step = innerWidth / 11;
const gridCount = 5;

const maxSales = computed(() => {
  const values = [...dashboard.value.sales.thisYear, ...dashboard.value.sales.lastYear].map(Number);
  return Math.max(1, ...values);
});

function buildPoint(value, index, maxValue) {
  const x = chartPadding.left + index * step;
  const y = chartPadding.top + innerHeight - (Number(value || 0) / maxValue) * innerHeight;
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
  return `${thisYearPath.value} L${Math.round(last.x)},${chartPadding.top + innerHeight} L${Math.round(first.x)},${chartPadding.top + innerHeight} Z`;
});

const gridlines = computed(() => {
  const lines = [];
  for (let i = 0; i < gridCount; i++) {
    const y = chartPadding.top + (innerHeight / (gridCount - 1)) * i;
    lines.push({ y });
  }
  return lines;
});

const statCards = computed(() => [
  {
    label: 'Total Sales',
    value: `$${Number(dashboard.value.metrics.totalSales || 0).toFixed(2)}`,
    note: 'Completed + processing orders',
    badge: 'Revenue',
  },
  {
    label: 'Total Orders',
    value: dashboard.value.metrics.totalOrders ?? 0,
    note: 'All orders in the system',
    badge: 'Flow',
  },
  {
    label: 'Products',
    value: dashboard.value.metrics.totalProducts ?? 0,
    note: 'Current catalog items',
    badge: 'Catalog',
  },
  {
    label: 'Customers',
    value: dashboard.value.metrics.totalCustomers ?? 0,
    note: 'Registered accounts',
    badge: 'Users',
  },
]);

const statusCards = computed(() => {
  const counts = dashboard.value.statusCounts || {};
  return [
    { label: 'Completed', value: counts.completed ?? 0, note: 'Good', variant: 'good' },
    { label: 'Processing', value: counts.processing ?? 0, note: 'Active', variant: 'info' },
    { label: 'Pending', value: counts.pending ?? 0, note: 'Watch', variant: 'warn' },
    { label: 'Cancelled', value: counts.cancelled ?? 0, note: 'Review', variant: 'danger' },
  ];
});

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
.panel,
.stat-card {
  border: 1px solid var(--border);
  background: var(--panel);
  box-shadow: var(--shadow);
}

.hero-card {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(320px, 0.95fr);
  gap: 18px;
  margin-bottom: 18px;
  padding: 26px;
  border-radius: 28px;
  background:
    radial-gradient(circle at top right, rgba(15, 138, 71, 0.1), transparent 22%),
    radial-gradient(circle at bottom left, rgba(10, 58, 160, 0.08), transparent 22%),
    rgba(255, 255, 255, 0.96);
}

.hero-copy h2 {
  margin: 0;
  font-size: clamp(2rem, 3vw, 3.2rem);
  line-height: 1.02;
  color: #0a2e9a;
}

.eyebrow,
.panel-kicker {
  margin: 0 0 8px;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.lede {
  max-width: 60ch;
  margin: 10px 0 0;
  color: #667085;
  line-height: 1.55;
}

.hero-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 18px;
}

.primary-btn,
.ghost-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 12px;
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
  border-color: #d6deeb;
  color: #18233f;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  align-content: start;
}

.metric-badge {
  padding: 16px;
  border-radius: 18px;
  background: linear-gradient(180deg, #f8fbff, #edf3ff);
  border: 1px solid #dce5f4;
}

.metric-badge.accent {
  background: linear-gradient(180deg, #eefbf4, #e3f7ec);
}

.metric-badge span {
  display: block;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.metric-badge strong {
  display: block;
  margin-top: 8px;
  font-size: 26px;
  line-height: 1;
  color: #0d1e3b;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 18px;
}

.stat-card {
  padding: 22px;
  border-radius: 22px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.stat-label {
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.stat-badge {
  padding: 5px 9px;
  border-radius: 999px;
  background: #eef3ff;
  color: #0a3aa0;
  font-size: 11px;
  font-weight: 800;
}

.stat-value {
  display: block;
  margin-top: 14px;
  font-size: 34px;
  line-height: 1;
  color: #0d1e3b;
}

.stat-note {
  display: block;
  margin-top: 10px;
  color: #667085;
  line-height: 1.4;
}

.content-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.9fr);
  gap: 18px;
  margin-bottom: 18px;
}

.panel,
.stat-card {
  overflow: hidden;
}

.panel {
  padding: 24px;
  border-radius: 24px;
}

.panel-head {
  display: flex;
  align-items: flex-start;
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
  font-weight: 800;
}

.legend {
  display: flex;
  gap: 14px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
}

.legend-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(26, 61, 182, 0.04);
  transition: background 0.2s ease;
}

.legend-item:hover {
  background: rgba(26, 61, 182, 0.08);
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 999px;
  display: inline-block;
  flex-shrink: 0;
}

.dot.blue {
  background: var(--primary);
  box-shadow: 0 0 0 3px rgba(26, 61, 182, 0.12);
}

.dot.muted {
  background: var(--muted);
  opacity: 0.7;
}

.chart {
  width: 100%;
  height: 320px;
}

.chart-stage {
  position: relative;
  width: 100%;
  background:
    radial-gradient(circle at 50% 0%, rgba(26, 61, 182, 0.03), transparent 50%),
    var(--panel);
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  padding: 20px 16px 12px;
  overflow: hidden;
}

.chart-stage::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary), var(--accent));
  opacity: 0.7;
}

.gridlines line {
  transition: stroke 0.2s ease;
}

.data-points {
  transition: transform 0.3s ease;
}

.data-points circle.pulse {
  animation: pulse 2s ease-in-out infinite;
  transform-origin: center;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.5;
  }
  50% {
    transform: scale(1.6);
    opacity: 0;
  }
}

.axis-labels text {
  transition: fill 0.2s ease;
}

.chart-panel:hover .gridlines line {
  stroke: #d4dcea;
}

.chart-panel:hover .axis-labels text {
  fill: var(--text);
}

.side-panel {
  display: grid;
  gap: 16px;
  align-content: start;
}

.status-stack {
  display: grid;
  gap: 10px;
}

.status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid #e4ebf5;
}

.status-row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.status-label {
  display: block;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.status-row strong {
  display: block;
  margin-top: 4px;
  color: #0d1e3b;
  font-size: 22px;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

.status-chip.good {
  background: #dff5ea;
  color: #0f5e43;
}

.status-chip.info {
  background: #dbe8ff;
  color: #0a3aa0;
}

.status-chip.warn {
  background: #fff0d7;
  color: #9a5f10;
}

.status-chip.danger {
  background: #f8d8d3;
  color: #be3a2b;
}

.mini-summary {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 4px;
}

.mini-summary > div {
  padding: 14px;
  border-radius: 16px;
  background: #f8fbff;
  border: 1px solid #e4ebf5;
}

.mini-summary span {
  display: block;
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.mini-summary strong {
  display: block;
  margin-top: 6px;
  color: #0d1e3b;
  font-size: 16px;
}

.lower-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  gap: 18px;
}

.category-list {
  display: grid;
  gap: 14px;
}

.category-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(180px, 240px) auto;
  gap: 12px;
  align-items: center;
}

.category-meta strong {
  display: block;
  color: #0d1e3b;
}

.category-meta span {
  display: block;
  margin-top: 4px;
  color: #667085;
  font-size: 13px;
}

.category-track {
  height: 10px;
  overflow: hidden;
  border-radius: 999px;
  background: #d9e5fa;
}

.category-fill {
  height: 100%;
  background: linear-gradient(90deg, #0a3aa0, #2c59c9);
}

.category-percent {
  color: #0a2e9a;
  font-weight: 800;
}

.table-wrap {
  overflow-x: auto;
  border-top: 1px solid #e4ebf5;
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
  background: #f3f7ff;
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

@media (max-width: 1180px) {
  .hero-card,
  .content-grid,
  .lower-grid {
    grid-template-columns: 1fr;
  }

  .stats-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .hero-card {
    padding: 20px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .hero-metrics,
  .mini-summary,
  .category-row {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 20px;
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
