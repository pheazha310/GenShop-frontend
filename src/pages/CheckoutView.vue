<template>
  <div class="checkout-page">
    <section class="checkout-hero">
      <div class="hero-copy">
        <p class="eyebrow">Purchase</p>
        <h1>Checkout</h1>
        <p class="hero-description">Create an order from your cart with a cleaner, calmer checkout flow.</p>
      </div>

      <div class="hero-stats">
        <div class="hero-stat">
          <span>Items</span>
          <strong>{{ cartItems.length }}</strong>
        </div>
        <div class="hero-stat">
          <span>Total</span>
          <strong>${{ subtotal.toFixed(2) }}</strong>
        </div>
      </div>
    </section>

    <div class="checkout-grid">
      <section class="panel form-panel">
        <div class="panel-head">
          <div>
            <span class="panel-kicker">Shipping</span>
            <h3>Shipping details</h3>
          </div>
          <span class="panel-note">All fields are required to complete the order</span>
        </div>

        <p v-if="errorMessage" class="form-error checkout-alert" role="alert">{{ errorMessage }}</p>
        <p v-else-if="successMessage" class="form-success checkout-alert" role="status">{{ successMessage }}</p>

        <form class="checkout-form" @submit.prevent="submit">
          <label class="field">
            <span>Shipping name</span>
            <input
              v-model.trim="form.shipping_name"
              :aria-invalid="Boolean(fieldErrors.shipping_name)"
              autocomplete="name"
              placeholder="Full name"
              @input="saveDraft"
            />
            <small v-if="fieldErrors.shipping_name" class="field-error">{{ fieldErrors.shipping_name }}</small>
          </label>

          <label class="field">
            <span>Phone</span>
            <input
              v-model.trim="form.shipping_phone"
              :aria-invalid="Boolean(fieldErrors.shipping_phone)"
              autocomplete="tel"
              inputmode="tel"
              placeholder="Phone number"
              @input="saveDraft"
            />
            <small v-if="fieldErrors.shipping_phone" class="field-error">{{ fieldErrors.shipping_phone }}</small>
          </label>

          <label class="field">
            <span>Address</span>
            <textarea
              v-model.trim="form.shipping_address"
              :aria-invalid="Boolean(fieldErrors.shipping_address)"
              autocomplete="street-address"
              rows="4"
              placeholder="Shipping address"
              @input="saveDraft"
            ></textarea>
            <small v-if="fieldErrors.shipping_address" class="field-error">{{ fieldErrors.shipping_address }}</small>
          </label>

          <label class="field">
            <span>Notes</span>
            <textarea v-model.trim="form.notes" rows="4" placeholder="Delivery notes" @input="saveDraft"></textarea>
          </label>

          <button class="primary-btn submit-btn" type="submit" :disabled="!canSubmit || isSubmitting">
            {{ isSubmitting ? 'Placing order...' : 'Place order' }}
          </button>
        </form>
      </section>

      <aside class="panel summary-panel">
        <div class="summary-head">
          <div>
            <span class="panel-kicker">Summary</span>
            <h3>Order summary</h3>
          </div>
          <span class="summary-pill">{{ cartItems.length }} item<span v-if="cartItems.length !== 1">s</span></span>
        </div>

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

        <div class="summary-items" v-if="cartItems.length">
          <div class="summary-items-head">
            <span>Items in cart</span>
          </div>
          <div v-for="item in cartItems.slice(0, 4)" :key="item.id" class="summary-item">
            <div class="summary-item-copy">
              <strong>{{ item.product?.name }}</strong>
              <span>x{{ item.quantity }}</span>
            </div>
            <strong>${{ (Number(item.quantity || 0) * Number(item.product?.price || 0)).toFixed(2) }}</strong>
          </div>
        </div>

        <div v-else class="empty-note">
          <strong>Your cart is empty</strong>
          <p>Add items before checking out.</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import api from '../services/api';
import { useAuthStore } from '../stores/auth';
import { useUiStore } from '../stores/ui';

const router = useRouter();
const auth = useAuthStore();
const ui = useUiStore();
const cartItems = ref([]);
const isSubmitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const fieldErrors = reactive({
  shipping_name: '',
  shipping_phone: '',
  shipping_address: '',
});
const form = reactive({
  shipping_name: '',
  shipping_phone: '',
  shipping_address: '',
  notes: '',
});
const draftKey = 'shop_checkout_draft';

const subtotal = computed(() =>
  cartItems.value.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.product?.price || 0), 0),
);

const canSubmit = computed(() =>
  cartItems.value.length > 0 &&
  form.shipping_name.trim().length > 1 &&
  form.shipping_phone.trim().length > 3 &&
  form.shipping_address.trim().length > 6 &&
  !isSubmitting.value,
);

function clearErrors() {
  errorMessage.value = '';
  successMessage.value = '';
  fieldErrors.shipping_name = '';
  fieldErrors.shipping_phone = '';
  fieldErrors.shipping_address = '';
}

function hydrateFromAccount() {
  auth.bootstrap?.();
  if (auth.user?.name && !form.shipping_name) {
    form.shipping_name = auth.user.name;
  }
  if (auth.user?.phone && !form.shipping_phone) {
    form.shipping_phone = auth.user.phone;
  }
}

function loadDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(draftKey) || 'null');
    if (!saved) return;
    form.shipping_name = saved.shipping_name || form.shipping_name;
    form.shipping_phone = saved.shipping_phone || form.shipping_phone;
    form.shipping_address = saved.shipping_address || form.shipping_address;
    form.notes = saved.notes || form.notes;
  } catch {
    // ignore malformed draft state
  }
}

function saveDraft() {
  localStorage.setItem(draftKey, JSON.stringify({
    shipping_name: form.shipping_name,
    shipping_phone: form.shipping_phone,
    shipping_address: form.shipping_address,
    notes: form.notes,
  }));
}

async function loadCart() {
  const { data } = await api.get('/cart');
  cartItems.value = data;
}

async function submit() {
  clearErrors();

  if (!canSubmit.value) {
    errorMessage.value = 'Please complete the shipping details before placing the order.';
    return;
  }

  isSubmitting.value = true;
  try {
    const { data } = await api.post('/checkout', form);
    successMessage.value = 'Order created successfully.';
    ui.notify('Order created successfully', 'success');
    if (typeof ui.flashAction === 'function') {
      ui.flashAction('orders');
    } else {
      ui.lastAction = 'orders';
    }
    window.dispatchEvent(new CustomEvent('shop:sync-activity', { detail: { type: 'checkout' } }));
    cartItems.value = [];
    form.shipping_address = '';
    form.notes = '';
    localStorage.removeItem(draftKey);
    router.push('/orders');
    return data;
  } catch (error) {
    const response = error?.response?.data;
    if (response?.errors) {
      fieldErrors.shipping_name = response.errors.shipping_name?.[0] || '';
      fieldErrors.shipping_phone = response.errors.shipping_phone?.[0] || '';
      fieldErrors.shipping_address = response.errors.shipping_address?.[0] || '';
      errorMessage.value = response.message || 'Please fix the highlighted fields.';
    } else {
      errorMessage.value = response?.message || 'Unable to place order right now.';
    }
  } finally {
    isSubmitting.value = false;
  }
}

watch(
  () => auth.user,
  () => hydrateFromAccount(),
  { immediate: true },
);

onMounted(async () => {
  loadDraft();
  hydrateFromAccount();
  await loadCart();
});
</script>

<style scoped>
.checkout-page {
  display: grid;
  gap: 26px;
  width: min(1120px, calc(100vw - 64px));
  margin: 28px auto 56px;
}

.checkout-hero {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 18px;
  padding: 30px 32px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 28px;
  background:
    radial-gradient(circle at top right, rgba(13, 58, 176, 0.12), transparent 28%),
    linear-gradient(180deg, rgba(245, 248, 255, 0.96), rgba(255, 255, 255, 0.9));
  box-shadow: 0 18px 42px rgba(15, 23, 42, 0.06);
}

.hero-copy {
  display: grid;
  gap: 12px;
}

.eyebrow,
.panel-kicker {
  margin: 0;
  color: #0f8a47;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

h1 {
  margin: 0;
  font-size: clamp(2.2rem, 4vw, 3.8rem);
  line-height: 0.95;
  letter-spacing: -0.05em;
  color: #0d1e3b;
}

.hero-description {
  margin: 0;
  max-width: 58ch;
  color: #667085;
  line-height: 1.55;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-stat,
.summary-pill {
  min-width: 160px;
  padding: 14px 16px;
  border: 1px solid rgba(214, 222, 235, 0.95);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.86);
}

.hero-stat span,
.summary-pill {
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero-stat strong {
  display: block;
  margin-top: 6px;
  color: #132a8b;
  font-size: 1.4rem;
}

.checkout-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 22px;
}

.panel {
  padding: 28px;
  border: 1px solid rgba(214, 222, 235, 0.92);
  border-radius: 26px;
  background: rgba(255, 255, 255, 0.96);
  box-shadow: 0 14px 34px rgba(15, 23, 42, 0.05);
}

.panel-head,
.summary-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 20px;
}

.panel-head > div,
.summary-head > div {
  display: grid;
  gap: 2px;
}

.panel h3 {
  margin: 0;
  color: #0a2e9a;
  font-size: 1.3rem;
}

.panel-note {
  color: #667085;
  font-size: 13px;
  font-weight: 700;
}

.checkout-alert {
  margin: 0 0 16px;
}

.checkout-form {
  display: grid;
  gap: 16px;
}

.field {
  display: grid;
  gap: 8px;
}

.field span {
  color: #31415f;
  font-size: 13px;
  font-weight: 700;
}

.field-error {
  color: #b42318;
  font-size: 12px;
  font-weight: 700;
}

input,
textarea {
  width: 100%;
  padding: 14px 16px;
  border: 1px solid #d5deee;
  border-radius: 16px;
  background: linear-gradient(180deg, #fff, #fbfcff);
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease;
}

input:focus,
textarea:focus {
  border-color: #0a3aa0;
  box-shadow: 0 0 0 4px rgba(10, 58, 160, 0.08);
}

textarea {
  min-height: 120px;
  resize: vertical;
}

.submit-btn {
  margin-top: 4px;
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.summary-panel {
  display: grid;
  gap: 16px;
  align-content: start;
}

.summary-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 999px;
  background: rgba(237, 248, 242, 0.95);
  color: #0f5e43;
}

.summary-row,
.summary-total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.summary-row {
  padding: 12px 0;
  border-bottom: 1px solid #e4ebf5;
  color: #667085;
}

.summary-total {
  padding-top: 8px;
  margin-top: 2px;
  font-size: 1.08rem;
  font-weight: 900;
  color: #0d1e3b;
}

.summary-items {
  display: grid;
  gap: 10px;
  padding-top: 8px;
}

.summary-items-head {
  color: #667085;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.summary-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-top: 1px solid #e4ebf5;
}

.summary-item-copy {
  display: grid;
  gap: 2px;
}

.summary-item-copy strong {
  color: #132a8b;
}

.summary-item-copy span {
  color: #667085;
  font-size: 13px;
}

.empty-note {
  display: grid;
  gap: 6px;
  margin-top: 4px;
  padding: 16px;
  border: 1px dashed #cfd9ea;
  border-radius: 18px;
  background: #f8fbff;
  color: #667085;
}

.empty-note strong {
  color: #132a8b;
}

@media (max-width: 980px) {
  .checkout-page {
    width: min(100vw - 24px, 100%);
  }

  .checkout-hero,
  .checkout-grid {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: stretch;
  }

  .hero-stats {
    width: 100%;
  }

  .hero-stat {
    flex: 1 1 180px;
  }
}

@media (max-width: 640px) {
  .checkout-page {
    width: min(100vw - 16px, 100%);
    margin: 16px auto 40px;
  }

  .checkout-hero,
  .panel {
    padding: 20px;
  }

  .hero-stat {
    min-width: 0;
    width: 100%;
  }
}
</style>
