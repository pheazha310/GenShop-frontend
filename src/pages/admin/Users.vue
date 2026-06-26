<template>
  <AdminShell>
    <section class="page-head">
      <div>
        <p class="eyebrow">Accounts</p>
        <h2>View Users</h2>
        <p class="lede">Inspect user accounts and order volume.</p>
      </div>
    </section>

    <article class="panel">
      <div class="panel-head">
        <h3>Users</h3>
        <button class="ghost-btn" type="button" @click="loadUsers">Refresh</button>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Orders</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="user in users" :key="user.id">
              <td><strong>{{ user.name }}</strong></td>
              <td>{{ user.email }}</td>
              <td>
                <span class="status" :class="{ admin: user.is_admin }">
                  {{ user.is_admin ? 'Admin' : 'Customer' }}
                </span>
              </td>
              <td>{{ user.orders_count || 0 }}</td>
              <td>{{ formatDate(user.created_at) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </article>
  </AdminShell>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../../services/api';
import AdminShell from '../../components/admin/AdminShell.vue';

const users = ref([]);

function formatDate(value) {
  if (!value) return '-';
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(value));
}

async function loadUsers() {
  const { data } = await api.get('/admin/users', { params: { per_page: 100 } });
  users.value = data.data || [];
}

onMounted(loadUsers);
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

.lede {
  color: #667085;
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

.panel-head h3 {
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
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #dff5ea;
  color: #0f5e43;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
}

.status.admin {
  background: #dbe8ff;
  color: #0a3aa0;
}
</style>
