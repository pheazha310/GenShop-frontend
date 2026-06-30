<template>
  <AdminShell>
    <section class="page-head">
      <div>
        <p class="eyebrow">Catalog</p>
        <h2>Product CRUD</h2>
        <p class="lede">Manage product records, stock, prices, and publishing state.</p>
      </div>
    </section>

    <section class="layout">
      <article class="panel form-panel">
        <div class="panel-head">
          <h3>{{ form.id ? 'Edit product' : 'New product' }}</h3>
          <button v-if="form.id" class="text-btn" type="button" @click="resetForm">
            <span class="material-symbols-rounded">close</span>
            Cancel edit
          </button>
        </div>

        <form class="form" @submit.prevent="saveProduct">
          <label>
            <span>Category</span>
            <select v-model="form.category_id">
              <option value="" disabled>Select a category</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
          </label>

          <label>
            <span>Name</span>
            <input v-model="form.name" type="text" placeholder="Wireless Headphones" />
          </label>

          <label>
            <span>Description</span>
            <textarea v-model="form.description" rows="4" placeholder="Product description"></textarea>
          </label>

          <div class="split">
            <label>
              <span>Price</span>
              <input v-model="form.price" type="number" step="0.01" min="0" />
            </label>
            <label>
              <span>Stock</span>
              <input v-model="form.stock" type="number" min="0" />
            </label>
          </div>

          <label>
            <span>Image URL</span>
            <input v-model="form.image" type="text" placeholder="https://..." />
          </label>

          <label class="checkbox">
            <input v-model="form.is_active" type="checkbox" />
            <span>Active</span>
          </label>

          <button class="primary-btn" type="submit" :disabled="loading">
            <span v-if="loading" class="material-symbols-rounded">hourglass_top</span>
            {{ loading ? 'Saving...' : form.id ? 'Update product' : 'Create product' }}
          </button>
        </form>
      </article>

      <article class="panel">
        <div class="panel-head">
          <h3>Products</h3>
          <button class="ghost-btn" type="button" @click="reloadAll">
            <span class="material-symbols-rounded">refresh</span>
            Refresh
          </button>
        </div>

        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="product in products" :key="product.id">
                <td>
                  <strong>{{ product.name }}</strong>
                  <p class="muted">{{ product.description || 'No description' }}</p>
                </td>
                <td>{{ product.category?.name || '-' }}</td>
                <td>${{ Number(product.price || 0).toFixed(2) }}</td>
                <td>{{ product.stock }}</td>
                <td>
                  <span class="status" :class="{ active: product.is_active }">
                    <span class="material-symbols-rounded" style="font-size:14px">
                      {{ product.is_active ? 'check_circle' : 'remove_circle' }}
                    </span>
                    {{ product.is_active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="actions">
                  <button class="link-btn" type="button" @click="editProduct(product)">
                    <span class="material-symbols-rounded" style="font-size:16px">edit</span>
                    Edit
                  </button>
                  <button class="danger-btn" type="button" @click="deleteProduct(product)">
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
const products = ref([]);
const loading = ref(false);
const form = reactive({
  id: null,
  category_id: '',
  name: '',
  description: '',
  price: '',
  stock: '',
  image: '',
  is_active: true,
});

function resetForm() {
  form.id = null;
  form.category_id = '';
  form.name = '';
  form.description = '';
  form.price = '';
  form.stock = '';
  form.image = '';
  form.is_active = true;
}

function editProduct(product) {
  form.id = product.id;
  form.category_id = product.category_id;
  form.name = product.name || '';
  form.description = product.description || '';
  form.price = product.price ?? '';
  form.stock = product.stock ?? '';
  form.image = product.image || '';
  form.is_active = Boolean(product.is_active);
}

async function loadCategories() {
  const { data } = await api.get('/admin/categories', { params: { per_page: 100 } });
  categories.value = data.data || [];
}

async function loadProducts() {
  const { data } = await api.get('/admin/products', { params: { per_page: 100 } });
  products.value = data.data || [];
}

async function reloadAll() {
  await Promise.all([loadCategories(), loadProducts()]);
}

async function saveProduct() {
  loading.value = true;
  try {
    const payload = {
      category_id: form.category_id,
      name: form.name,
      description: form.description,
      price: form.price,
      stock: form.stock,
      image: form.image,
      is_active: form.is_active,
    };

    if (form.id) {
      await api.put(`/admin/products/${form.id}`, payload);
    } else {
      await api.post('/admin/products', payload);
    }

    await loadProducts();
    resetForm();
  } finally {
    loading.value = false;
  }
}

async function deleteProduct(product) {
  if (!window.confirm(`Delete product "${product.name}"?`)) return;
  await api.delete(`/admin/products/${product.id}`);
  await loadProducts();
  if (form.id === product.id) resetForm();
}

onMounted(reloadAll);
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
textarea,
select {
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
textarea:hover,
select:hover {
  border-color: #c4d0e6;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.04), 0 0 0 1px rgba(255, 255, 255, 0.9) inset;
  transform: translateY(-1px);
}

input:focus,
textarea:focus,
select:focus {
  border-color: rgba(26, 61, 182, 0.5);
  box-shadow: 0 0 0 4px rgba(26, 61, 182, 0.1), 0 2px 6px rgba(15, 23, 42, 0.04);
  transform: translateY(-1px);
}

select {
  appearance: none;
  -webkit-appearance: none;
  -moz-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  cursor: pointer;
  padding-right: 36px;
}

.select option {
  background: #fff;
  color: var(--text);
  padding: 8px;
}

.split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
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
  border-radius: var(--radius-md);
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
  border-radius: var(--radius-md);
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
  border-radius: var(--radius-md);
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

.loading-overlay {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(8px);
  z-index: 50;
  color: var(--primary-dark);
  font-weight: 700;
  font-size: 14px;
}

@media (max-width: 1180px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .panel {
    max-width: 100%;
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