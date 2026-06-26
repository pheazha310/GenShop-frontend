<template>
  <div class="stack">
    <SectionHeading kicker="History" title="Orders" subtitle="Your own orders only." />
    <div class="stack">
      <div v-for="order in orders" :key="order.id" class="list-card">
        <div>
          <strong>Order #{{ order.id }}</strong>
          <p class="muted">{{ order.status }} - ${{ Number(order.total_amount).toFixed(2) }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue';
import api from '../services/api';
import SectionHeading from '../components/SectionHeading.vue';

const orders = ref([]);

onMounted(async () => {
  const { data } = await api.get('/orders');
  orders.value = data;
});
</script>
