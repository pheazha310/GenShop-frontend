<template>
  <div class="stack">
    <SectionHeading kicker="Purchase" title="Cart" subtitle="Manage quantities before checkout." />
    <div class="stack">
      <div v-for="item in items" :key="item.id" class="list-card">
        <div>
          <strong>{{ item.product?.name }}</strong>
          <p class="muted">${{ Number(item.product?.price || 0).toFixed(2) }}</p>
        </div>
        <div class="inline-actions">
          <button class="ghost-btn" @click="updateQuantity(item, item.quantity - 1)">-</button>
          <span>{{ item.quantity }}</span>
          <button class="ghost-btn" @click="updateQuantity(item, item.quantity + 1)">+</button>
          <button class="ghost-btn" @click="removeItem(item.id)">Remove</button>
        </div>
      </div>
    </div>
    <RouterLink class="primary-btn" to="/checkout">Go to Checkout</RouterLink>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';

const items = ref([]);

async function loadItems() {
  const { data } = await api.get('/cart');
  items.value = data;
}

async function updateQuantity(item, quantity) {
  if (quantity < 1) return;
  await api.put(`/cart/${item.id}`, { quantity });
  await loadItems();
}

async function removeItem(id) {
  await api.delete(`/cart/${id}`);
  await loadItems();
}

onMounted(loadItems);
</script>
