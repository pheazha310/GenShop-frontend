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
          <button v-if="form.id" class="text-btn" type="button" @click="resetForm">
            <span class="material-symbols-rounded">close</span>
            Cancel edit
          </button>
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
            <span v-if="loading" class="material-symbols-rounded">hourglass_top</span>
            {{ loading ? 'Saving...' : form.id ? 'Update category' : 'Create category' }}
          </button>
        </form>
      </article>

      <article class="panel">
        <div class="panel-head">
          <h3>Categories</h3>
          <button class="ghost-btn" type="button" @click="loadCategories">
            <span class="material-symbols-rounded">refresh</span>
            Refresh
          </button>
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
                    <span class="material-symbols-rounded" style="font-size:14px">
                      {{ category.is_active ? 'check_circle' : 'remove_circle' }}
                    </span>
                    {{ category.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="actions">
                  <button class="link-btn" type="button" @click="editCategory(category)">
                    <span class="material-symbols-rounded" style="font-size:16px">edit</span>
                    Edit
                  </button>
                  <button class="danger-btn" type="button" @click="deleteCategory(category)">
                    <span class="material-symbols-rounded" style="font-size:16px">delete</span>
                    Delete
                  </button>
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
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0,0&display=swap');

* {
  box-sizing: border-box;
}

.material-symbols-rounded {
  font-family: "Material Symbols Rounded";
  font-size: 18px;
  font-weight: normal;
  font-style: normal;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
}

.page-head {
  margin-bottom: 24px;
}

.eyebrow {
  margin: 0 0 8px;
  color: var(--accent);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h2 {
  margin: 0;
  font-size: clamp(1.6rem, 2vw, 2rem);
  color: var(--primary-dark);
  font-family: "Manrope", "Inter", ui-sans-serif, system-ui, sans-serif;
  letter-spacing: -0.04em;
  line-height: 1.1;
}

.lede {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.55;
}

.layout {
  display: grid;
  grid-template-columns: 400px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

.panel {
  padding: 24px;
  border: 1px solid var(--border);
  background: var(--panel);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  backdrop-filter: blur(12px);
  transition: box-shadow 0.2s ease, border-color 0.2s ease;
}

.panel:hover {
  box-shadow: var(--shadow-lg);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.panel-head h3 {
  margin: 0;
  font-size: 1.25rem;
  color: var(--primary-dark);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.form {
  display: grid;
  gap: 16px;
}

label {
  display: grid;
  gap: 8px;
}

label span {
  font-size: 13px;
  font-weight: 700;
  color: #30415f;
  letter-spacing: 0.01em;
}

input,
textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #d5deee;
  outline: none;
  background: #fff;
  color: var(--text);
  border-radius: var(--radius-md);
  font-size: 14px;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.02), 0 0 0 1px rgba(255, 255, 255, 0.8) inset;
}

input:hover,
textarea:hover {
  border-color: #c4d0e6;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04), 0 0 0 1px rgba(255, 255, 255, 0.9) inset;
  transform: translateY(-1px);
}

input:focus,
textarea:focus {
  border-color: rgba(26, 61, 182, 0.5);
  box-shadow: 0 0 0 4px rgba(26, 61, 182, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04);
  transform: translateY(-1px);
}

.checkbox {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.checkbox input[type="checkbox"] {
  width: 18px;
  height: 18px;
  accent-color: var(--primary);
  cursor: pointer;
}

.checkbox span {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
}

.primary-btn,
.ghost-btn,
.text-btn,
.danger-btn,
.link-btn {
  min-height: 42px;
  padding: 0 16px;
  border: 1px solid transparent;
  font-weight: 700;
  cursor: pointer;
  border-radius: var(--radius-md);
  font-size: 14px;
  transition: transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease, border-color 0.15s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.primary-btn {
  background: linear-gradient(135deg, var(--primary), var(--primary-dark));
  color: #fff;
  box-shadow: var(--shadow);
}

.primary-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: var(--shadow-lg);
}

.primary-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ghost-btn {
  background: rgba(255, 255, 255, 0.82);
  color: #2c3a61;
  border-color: var(--border);
}

.ghost-btn:hover:not(:disabled) {
  background: #f6f8fb;
  border-color: #c4cdde;
  transform: translateY(-1px);
}

.text-btn,
.link-btn {
  min-height: auto;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--primary);
  font-weight: 700;
  border-radius: 0;
}

.text-btn:hover,
.link-btn:hover {
  color: var(--primary-dark);
  text-decoration: underline;
  text-underline-offset: 4px;
}

.danger-btn {
  background: #dc2626;
  color: #fff;
}

.danger-btn:hover {
  background: #b91c1c;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(220, 38, 38, 0.25);
}

.table-wrap {
  overflow-x: auto;
  border-radius: var(--radius-md);
  border: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(12px);
  box-shadow: var(--shadow);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

thead {
  background: linear-gradient(180deg, rgba(26, 61, 182, 0.06), rgba(26, 61, 182, 0.02));
}

th {
  padding: 16px 20px;
  text-align: left;
  color: #667085;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

td {
  padding: 18px 20px;
  border-bottom: 1px solid #e4ebf5;
  vertical-align: middle;
}

tbody tr {
  transition: background 0.15s ease;
}

tbody tr:hover {
  background: rgba(26, 61, 182, 0.02);
}

tbody tr:last-child td {
  border-bottom: none;
}

.status {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 12px;
  border-radius: 999px;
  background: #fef2f2;
  color: #dc2626;
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border: 1px solid #fecaca;
  transition: all 0.2s ease;
}

.status.active {
  background: #ecfdf5;
  color: #059669;
  border-color: #a7f3d0;
}

.actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 860px) {
  .layout {
    gap: 16px;
  }

  .panel {
    padding: 18px;
  }

  .panel-head {
    flex-direction: column;
    align-items: flex-start;
  }

  th,
  td {
    padding: 14px 16px;
  }

  .actions {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>