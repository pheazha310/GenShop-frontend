<template>
  <AdminShell>
    <section class="page-head">
      <div>
        <p class="eyebrow">Catalog</p>
        <h2>Category CRUD</h2>
        <p class="lede">Create, update, activate, and delete product categories.</p>
      </div>
    </section>

    <section class="layout">
      <article class="panel form-panel">
        <div class="panel-head">
          <h3>{{ form.id ? 'Edit category' : 'New category' }}</h3>
          <button v-if="form.id" class="text-btn" type="button" @click="resetForm">Cancel edit</button>
        </div>

        <form class="form" @submit.prevent="saveCategory">
          <label>
            <span>Name</span>
            <input v-model="form.name" type="text" placeholder="Electronics" />
          </label>

          <label>
            <span>Description</span>
            <textarea v-model="form.description" rows="4" placeholder="Category description"></textarea>
          </label>

          <label class="checkbox">
            <input v-model="form.is_active" type="checkbox" />
            <span>Active</span>
          </label>

          <button class="primary-btn" type="submit" :disabled="loading">
            {{ loading ? 'Saving...' : form.id ? 'Update category' : 'Create category' }}
          </button>
        </form>
      </article>

      <article class="panel">
        <div class="panel-head">
          <h3>Categories</h3>
          <button class="ghost-btn" type="button" @click="loadCategories">Refresh</button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Products</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="category in categories" :key="category.id">
                <td>
                  <strong>{{ category.name }}</strong>
                  <p class="muted">{{ category.description || 'No description' }}</p>
                </td>
                <td>{{ category.products_count || 0 }}</td>
                <td>
                  <span class="status" :class="{ active: category.is_active }">
                    {{ category.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="actions">
                  <button class="link-btn" type="button" @click="editCategory(category)">Edit</button>
                  <button class="danger-btn" type="button" @click="deleteCategory(category)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </article>
    </section>
  </AdminShell>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue';
import api from '../../services/api';
import AdminShell from '../../components/admin/AdminShell.vue';

const categories = ref([]);
const loading = ref(false);
const form = reactive({
  id: null,
  name: '',
  description: '',
  is_active: true,
});

function resetForm() {
  form.id = null;
  form.name = '';
  form.description = '';
  form.is_active = true;
}

function editCategory(category) {
  form.id = category.id;
  form.name = category.name || '';
  form.description = category.description || '';
  form.is_active = Boolean(category.is_active);
}

async function loadCategories() {
  const { data } = await api.get('/admin/categories', { params: { per_page: 100 } });
  categories.value = data.data || [];
}

async function saveCategory() {
  loading.value = true;
  try {
    const payload = {
      name: form.name,
      description: form.description,
      is_active: form.is_active,
    };
    if (form.id) {
      await api.put(`/admin/categories/${form.id}`, payload);
    } else {
      await api.post('/admin/categories', payload);
    }
    await loadCategories();
    resetForm();
  } finally {
    loading.value = false;
  }
}

async function deleteCategory(category) {
  if (!window.confirm(`Delete category "${category.name}"?`)) return;
  await api.delete(`/admin/categories/${category.id}`);
  await loadCategories();
  if (form.id === category.id) resetForm();
}

onMounted(loadCategories);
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
.muted {
  color: #667085;
}

.layout {
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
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

.panel-head h3 {
  margin: 0;
  color: #0a2e9a;
}

.form {
  display: grid;
  gap: 14px;
}

label {
  display: grid;
  gap: 6px;
}

label span {
  font-size: 13px;
  font-weight: 700;
  color: #31415f;
}

input,
textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cfd9ea;
  outline: none;
  background: #fff;
}

input:focus,
textarea:focus {
  border-color: #0a3aa0;
  box-shadow: 0 0 0 4px rgba(10, 58, 160, 0.08);
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
}

.primary-btn,
.ghost-btn,
.text-btn,
.danger-btn,
.link-btn {
  min-height: 42px;
  padding: 0 14px;
  border: 1px solid transparent;
  background: #0a3aa0;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.ghost-btn,
.text-btn {
  background: #fff;
  color: #18233f;
  border-color: #d6deeb;
}

.text-btn,
.link-btn {
  min-height: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: #0a3aa0;
}

.danger-btn {
  background: #c0362c;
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
  vertical-align: top;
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

.status.active {
  background: #dff5ea;
  color: #0f5e43;
}

.actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
