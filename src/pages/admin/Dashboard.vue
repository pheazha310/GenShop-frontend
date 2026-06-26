<template>
  <div class="admin-dashboard">
    <aside class="sidebar">
      <div class="brand-block">
        <h1>GenShop<br />Admin</h1>
        <p>System Manager</p>
      </div>

      <nav class="side-nav">
        <RouterLink to="/admin/dashboard" class="active">
          <span class="icon">▣</span>
          Dashboard
        </RouterLink>
        <a href="javascript:void(0)">
          <span class="icon">△</span>
          Categories
        </a>
        <a href="javascript:void(0)">
          <span class="icon">▭</span>
          Products
        </a>
        <a href="javascript:void(0)">
          <span class="icon">◫</span>
          Orders
        </a>
        <a href="javascript:void(0)">
          <span class="icon">◔</span>
          Customers
        </a>
        <RouterLink to="/admin/logout">
          <span class="icon">⟲</span>
          Logout
        </RouterLink>
      </nav>

      <div class="side-footer">
        <div class="user-chip">
          <div class="avatar">{{ initials }}</div>
          <div>
            <strong>{{ userName }}</strong>
            <span>{{ userEmail }}</span>
          </div>
        </div>
      </div>
    </aside>

    <main class="content">
      <header class="hero">
        <div>
          <h2>Overview Dashboard</h2>
          <p>Welcome back. Here's what's happening today.</p>
        </div>
        <div class="actions">
          <button class="outline-btn" type="button">Last 30 Days</button>
          <button class="primary-btn" type="button">Export Report</button>
        </div>
      </header>

      <section class="stats">
        <article v-for="card in stats" :key="card.label" class="stat-card">
          <div class="stat-top">
            <span>{{ card.label }}</span>
            <span class="stat-icon">{{ card.icon }}</span>
          </div>
          <div class="stat-value">{{ card.value }}</div>
          <div class="stat-note" :class="card.variant">{{ card.note }}</div>
        </article>
      </section>

      <section class="middle-grid">
        <article class="panel chart-panel">
          <div class="panel-head">
            <h3>Sales Overview</h3>
            <div class="legend">
              <span><i class="dot blue"></i> This Year</span>
              <span><i class="dot gray"></i> Last Year</span>
            </div>
          </div>

          <svg viewBox="0 0 720 240" class="chart" preserveAspectRatio="none">
            <defs>
              <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stop-color="#0a3aa0" stop-opacity="0.18" />
                <stop offset="100%" stop-color="#0a3aa0" stop-opacity="0" />
              </linearGradient>
            </defs>
            <path :d="areaPath" fill="url(#areaGrad)" />
            <path :d="thisPath" fill="none" stroke="#0a3aa0" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            <path :d="lastPath" fill="none" stroke="#c4ccd8" stroke-width="2.5" stroke-dasharray="6 4" stroke-linecap="round" stroke-linejoin="round" />
            <g v-for="point in thisYearPoints" :key="`${point.x}-${point.y}`">
              <circle :cx="point.x" :cy="point.y" r="4" fill="#fff" stroke="#0a3aa0" stroke-width="2.5" />
            </g>
            <g font-size="11" fill="#7a859a" text-anchor="middle">
              <text v-for="(m, idx) in months" :key="m" :x="idx * step" y="216">{{ m }}</text>
            </g>
          </svg>
        </article>

        <article class="panel categories-panel">
          <div class="panel-head">
            <h3>Top Categories</h3>
          </div>

          <ul class="rank-list">
            <li v-for="cat in categories" :key="cat.name" class="rank-item">
              <div class="rank-head">
                <span>{{ cat.name }}</span>
                <span>{{ cat.percent }}%</span>
              </div>
              <div class="rank-bar">
                <div class="rank-fill" :style="{ width: `${cat.percent}%` }"></div>
              </div>
            </li>
          </ul>

          <button class="secondary-btn" type="button">Detailed Analytics</button>
        </article>
      </section>

      <article class="panel table-panel">
        <div class="panel-head">
          <h3>Recent Orders</h3>
          <a href="javascript:void(0)">View All Orders</a>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentOrders" :key="order.id">
                <td><strong>#{{ order.id }}</strong></td>
                <td>
                  <div class="customer-cell">
                    <div class="mini-avatar">{{ order.initials }}</div>
                    <span>{{ order.customer }}</span>
                  </div>
                </td>
                <td>{{ order.amount }}</td>
                <td><span class="status" :class="order.statusClass">{{ order.status }}</span></td>
                <td><span class="view-icon">◉</span></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="pagination">
          <span class="active">1</span>
          <span>2</span>
          <span>3</span>
        </div>
      </article>
    </main>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useAuthStore } from '../../stores/auth';

const auth = useAuthStore();
const userName = computed(() => auth.user?.name || 'Admin User');
const userEmail = computed(() => auth.user?.email || 'admin@example.com');
const initials = computed(() => {
  return (userName.value || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
});

const stats = [
  { label: 'TOTAL SALES', value: '$124,592.00', note: '+12% Compared to $111,242 last month', variant: 'up', icon: '◎' },
  { label: 'TOTAL ORDERS', value: '1,240', note: '+5% Across all shop categories', variant: 'up', icon: '◫' },
  { label: 'TOTAL PRODUCTS', value: '842', note: 'Stable Active in the catalog', variant: 'neutral', icon: '▣' },
  { label: 'TOTAL CUSTOMERS', value: '15,892', note: '+8% Verified registered users', variant: 'up', icon: '◔' },
];

const categories = [
  { name: 'Electronics', percent: 45 },
  { name: 'Fashion', percent: 28 },
  { name: 'Home & Living', percent: 15 },
  { name: 'Accessories', percent: 12 },
];

const recentOrders = [
  { id: 'ORD-8921', customer: 'Jane Doe', initials: 'JD', amount: '$245.00', status: 'COMPLETED', statusClass: 'completed' },
  { id: 'ORD-8920', customer: 'Marcus Sterling', initials: 'MS', amount: '$1,120.50', status: 'PENDING', statusClass: 'pending' },
  { id: 'ORD-8919', customer: 'Alisa Hoffman', initials: 'AH', amount: '$84.99', status: 'COMPLETED', statusClass: 'completed' },
  { id: 'ORD-8918', customer: 'Robert Wright', initials: 'RW', amount: '$422.00', status: 'CANCELLED', statusClass: 'cancelled' },
  { id: 'ORD-8917', customer: 'Elena Lopez', initials: 'EL', amount: '$2,300.00', status: 'PROCESSING', statusClass: 'processing' },
];

const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL'];
const thisYearValues = [18, 28, 30, 44, 74, 75, 31, 79];
const lastYearValues = [10, 14, 16, 22, 39, 41, 20, 45];
const chartWidth = 720;
const chartHeight = 200;
const step = chartWidth / 6;
const minValue = 0;
const maxValue = 80;
const range = maxValue - minValue;

function toPoint(value, index) {
  const x = index * step;
  const y = chartHeight - ((value - minValue) / range) * (chartHeight - 20);
  return { x, y };
}

const thisYearPoints = thisYearValues.slice(0, 7).map(toPoint);
const lastYearPoints = lastYearValues.slice(0, 7).map(toPoint);

const thisPath = thisYearPoints.map((point, index) => `${index === 0 ? 'M' : 'L'}${Math.round(point.x)},${Math.round(point.y)}`).join(' ');
const lastPath = lastYearPoints.map((point, index) => `${index === 0 ? 'M' : 'L'}${Math.round(point.x)},${Math.round(point.y)}`).join(' ');
const areaPath = `${thisPath} L${Math.round(thisYearPoints[thisYearPoints.length - 1].x)},${chartHeight} L${Math.round(thisYearPoints[0].x)},${chartHeight} Z`;
</script>

<style scoped>
.admin-dashboard {
  display: grid;
  grid-template-columns: 248px minmax(0, 1fr);
  min-height: 100vh;
  background: #f6f7fc;
  color: #17223f;
}

.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 28px 0 18px;
  border-right: 1px solid #d1d7e5;
  background: #fafbff;
}

.brand-block {
  padding: 0 24px 22px;
}

.brand-block h1 {
  margin: 0;
  font-size: 32px;
  line-height: 0.96;
  letter-spacing: -0.04em;
  color: #0a2e9a;
}

.brand-block p {
  margin: 10px 0 0;
  color: #667085;
}

.side-nav {
  display: grid;
  gap: 6px;
  padding: 18px 14px 0;
}

.side-nav a {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 0 14px;
  color: #2a3559;
  font-weight: 600;
}

.side-nav a.active {
  background: #dbe8ff;
  color: #0a3aa0;
}

.icon {
  width: 22px;
  display: inline-grid;
  place-items: center;
  color: #0a3aa0;
}

.side-footer {
  margin-top: auto;
  padding: 18px 18px 0;
}

.user-chip {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-top: 18px;
  border-top: 1px solid #d1d7e5;
}

.avatar,
.mini-avatar {
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  background: #2442b8;
  color: #fff;
  font-weight: 800;
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
}

.user-chip strong {
  display: block;
  font-size: 16px;
}

.user-chip span {
  display: block;
  color: #667085;
  font-size: 13px;
  max-width: 160px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.content {
  padding: 24px 32px 32px;
}

.hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 18px;
  margin-bottom: 26px;
}

.hero h2 {
  margin: 0;
  color: #0a2e9a;
  font-size: 34px;
  line-height: 1.05;
}

.hero p {
  margin: 8px 0 0;
  color: #667085;
  font-size: 16px;
}

.actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

.primary-btn,
.outline-btn,
.secondary-btn {
  min-height: 46px;
  padding: 0 18px;
  border: 1px solid transparent;
  background: #0a3aa0;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.outline-btn,
.secondary-btn {
  background: #fff;
  color: #18233f;
  border-color: #d1d7e5;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
  margin-bottom: 22px;
}

.stat-card,
.panel {
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid #d1d7e5;
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.stat-card {
  min-height: 166px;
  padding: 22px 22px 18px;
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  color: #667085;
}

.stat-icon {
  color: #0a3aa0;
  font-size: 20px;
}

.stat-value {
  margin-top: 12px;
  font-size: 38px;
  line-height: 1;
  font-weight: 800;
  color: #0d1e3b;
}

.stat-note {
  margin-top: 10px;
  font-size: 13px;
  line-height: 1.35;
  color: #667085;
}

.stat-note.up {
  color: #0f8a47;
}

.stat-note.neutral {
  color: #667085;
}

.middle-grid {
  display: grid;
  grid-template-columns: minmax(0, 2.1fr) minmax(320px, 1fr);
  gap: 20px;
  margin-bottom: 20px;
}

.panel {
  padding: 28px;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 18px;
}

.panel-head h3 {
  margin: 0;
  color: #0a2e9a;
  font-size: 22px;
}

.panel-head a {
  color: #0a2e9a;
  font-weight: 700;
}

.legend {
  display: flex;
  gap: 14px;
  color: #475067;
  font-size: 13px;
}

.legend span {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
}

.dot.blue {
  background: #0a3aa0;
}

.dot.gray {
  background: #c4ccd8;
}

.chart {
  width: 100%;
  height: 330px;
}

.rank-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 18px;
}

.rank-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  font-size: 16px;
  font-weight: 600;
}

.rank-bar {
  margin-top: 8px;
  height: 10px;
  background: #d8e4fb;
  overflow: hidden;
}

.rank-fill {
  height: 100%;
  background: #0a3aa0;
}

.secondary-btn {
  width: 100%;
  margin-top: 28px;
}

.table-wrap {
  overflow-x: auto;
  border-top: 1px solid #d1d7e5;
}

table {
  width: 100%;
  border-collapse: collapse;
  table-layout: fixed;
}

thead th {
  background: #eef3ff;
  padding: 18px 24px;
  text-align: left;
  color: #576176;
  font-size: 12px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

tbody td {
  padding: 22px 24px;
  border-bottom: 1px solid #d1d7e5;
}

.customer-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mini-avatar {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #c7d6f4;
  color: #132b57;
}

.status {
  display: inline-flex;
  align-items: center;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
}

.status.completed {
  background: #6ae7ba;
  color: #0f5e43;
}

.status.pending {
  background: #b97711;
  color: #fff3d9;
}

.status.processing {
  background: #7ee7bc;
  color: #0f5e43;
}

.status.cancelled {
  background: #f8d8d3;
  color: #be3a2b;
}

.view-icon {
  color: #8a8f9d;
  font-size: 20px;
}

.pagination {
  display: flex;
  justify-content: center;
  gap: 6px;
  padding-top: 18px;
}

.pagination span {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border: 1px solid #d1d7e5;
  background: #fff;
}

.pagination .active {
  background: #0a3aa0;
  color: #fff;
  border-color: #0a3aa0;
}

@media (max-width: 1180px) {
  .admin-dashboard {
    grid-template-columns: 1fr;
  }

  .sidebar {
    position: relative;
    height: auto;
  }

  .content {
    padding-top: 16px;
  }

  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .middle-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 760px) {
  .hero,
  .actions {
    flex-direction: column;
    align-items: stretch;
  }

  .stats {
    grid-template-columns: 1fr;
  }

  .content {
    padding: 18px;
  }

  .panel {
    padding: 20px;
  }
}
</style>
