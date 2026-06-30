import { defineStore } from 'pinia';

let toastId = 0;
let flashTimer = null;

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
    counts: {
      cart: 0,
      wishlist: 0,
      orders: 0,
    },
    lastAction: '',
  }),
  getters: {
    cartCount: (state) => state.counts.cart,
    wishlistCount: (state) => state.counts.wishlist,
    orderCount: (state) => state.counts.orders,
  },
  actions: {
    notify(message, type = 'success', timeout = 2600) {
      const id = ++toastId;
      this.toasts.push({ id, message, type });
      window.setTimeout(() => {
        this.dismiss(id);
      }, timeout);
      return id;
    },
    dismiss(id) {
      this.toasts = this.toasts.filter((toast) => toast.id !== id);
    },
    setCounts(payload) {
      if (typeof payload.cart === 'number') {
        this.counts.cart = Math.max(0, payload.cart);
      }
      if (typeof payload.wishlist === 'number') {
        this.counts.wishlist = Math.max(0, payload.wishlist);
      }
      if (typeof payload.orders === 'number') {
        this.counts.orders = Math.max(0, payload.orders);
      }
    },
    bumpCount(key, delta = 1) {
      if (!Object.prototype.hasOwnProperty.call(this.counts, key)) return;
      this.counts[key] = Math.max(0, Number(this.counts[key] || 0) + Number(delta || 0));
    },
    flashAction(type) {
      this.lastAction = type;
      clearTimeout(flashTimer);
      flashTimer = window.setTimeout(() => {
        if (this.lastAction === type) {
          this.lastAction = '';
        }
      }, 850);
    },
  },
});
