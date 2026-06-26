<template>
  <div class="page-shell">
    <SectionHeading kicker="Purchase" title="Checkout" subtitle="Create an order from your cart." />

    <div class="page-grid">
      <section class="panel form-panel">
        <h3>Shipping details</h3>
        <form class="form" @submit.prevent="submit">
          <label>
            <span>Shipping name</span>
            <input v-model="form.shipping_name" placeholder="Full name" />
          </label>
          <label>
            <span>Phone</span>
            <input v-model="form.shipping_phone" placeholder="Phone number" />
          </label>
          <label>
            <span>Address</span>
            <textarea v-model="form.shipping_address" rows="4" placeholder="Shipping address"></textarea>
          </label>
          <label>
            <span>Notes</span>
            <textarea v-model="form.notes" rows="4" placeholder="Delivery notes"></textarea>
          </label>
          <button class="primary-btn" type="submit">Place order</button>
        </form>
      </section>

      <aside class="panel summary-panel">
        <h3>Order summary</h3>
        <div class="summary-row">
          <span>Subtotal</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
        </div>
        <div class="summary-row">
          <span>Shipping</span>
          <strong>Calculated later</strong>
        </div>
        <div class="summary-total">
          <span>Total</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
        </div>

        <div v-if="cartItems.length" class="item-preview">
          <div v-for="item in cartItems.slice(0, 4)" :key="item.id" class="preview-row">
            <span>{{ item.product?.name }}</span>
            <strong>x{{ item.quantity }}</strong>
          </div>
        </div>

        <div v-else class="empty-note">
          Your cart is empty. Add items before checking out.
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';
import { useUiStore } from '../stores/ui';

const router = useRouter();
const ui = useUiStore();
const cartItems = ref([]);
const form = reactive({
  shipping_name: '',
  shipping_phone: '',
  shipping_address: '',
  notes: '',
});

const subtotal = computed(() =>
  cartItems.value.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.product?.price || 0), 0),
);

async function loadCart() {
  const { data } = await api.get('/cart');
  cartItems.value = data;
}

async function submit() {
  if (!cartItems.value.length) return;
  await api.post('/checkout', form);
  ui.notify('Order created successfully', 'success');
  router.push('/orders');
}

onMounted(loadCart);
</script>

<style scoped>
.page-shell {
  display: grid;
  gap: 20px;
}

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 18px;
}

.panel {
  padding: 24px;
  border: 1px solid #d6deeb;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 1px 0 rgba(15, 23, 42, 0.03);
}

.panel h3 {
  margin: 0 0 18px;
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
  background: #fff;
  outline: none;
}

input:focus,
textarea:focus {
  border-color: #0a3aa0;
  box-shadow: 0 0 0 4px rgba(10, 58, 160, 0.08);
}

.primary-btn {
  min-height: 44px;
  border: 0;
  background: #0a3aa0;
  color: #fff;
  font-weight: 700;
  cursor: pointer;
}

.summary-row,
.summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-row {
  padding: 10px 0;
  border-bottom: 1px solid #e4ebf5;
  color: #667085;
}

.summary-total {
  padding-top: 8px;
  margin-top: 8px;
  font-size: 18px;
  font-weight: 800;
  color: #0d1e3b;
}

.item-preview {
  display: grid;
  gap: 10px;
  margin-top: 18px;
}

.preview-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid #e4ebf5;
}

.empty-note {
  margin-top: 18px;
  padding: 14px;
  border: 1px dashed #cfd9ea;
  color: #667085;
  background: #f8fbff;
}

@media (max-width: 980px) {
  .page-grid {
    grid-template-columns: 1fr;
  }
}
</style>
