<template>
  <div class="stack">
    <SectionHeading kicker="Saved" title="Wishlist" subtitle="Private list from the API." />
    <div class="stack">
      <div v-for="item in items" :key="item.id" class="list-card">
        <div>
          <strong>{{ item.product?.name }}</strong>
          <p class="muted">${{ Number(item.product?.price || 0).toFixed(2) }}</p>
        </div>
        <button class="ghost-btn" @click="removeItem(item.product_id)">Remove</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';

const items = ref([]);

async function loadItems() {
  const { data } = await api.get('/wishlist');
  items.value = data;
}

async function removeItem(productId) {
  await api.delete(`/wishlist/${productId}`);
  await loadItems();
}

onMounted(loadItems);
</script>
