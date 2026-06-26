<template>
  <div class="auth-card">
    <SectionHeading kicker="Place Order" title="Checkout" subtitle="Create an order from your cart." />
    <form class="stack" @submit.prevent="submit">
      <input v-model="form.shipping_name" placeholder="Shipping Name" />
      <input v-model="form.shipping_phone" placeholder="Shipping Phone" />
      <textarea v-model="form.shipping_address" rows="4" placeholder="Shipping Address"></textarea>
      <textarea v-model="form.notes" rows="4" placeholder="Notes"></textarea>
      <button class="primary-btn" type="submit">Checkout</button>
    </form>
  </div>
</template>

<script setup>
import { reactive } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';
import { useUiStore } from '../stores/ui';

const ui = useUiStore();

const form = reactive({
  shipping_name: '',
  shipping_phone: '',
  shipping_address: '',
  notes: '',
});

async function submit() {
  await api.post('/checkout', form);
  ui.notify('Order created successfully', 'success');
}
</script>
