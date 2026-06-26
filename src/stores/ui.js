import { defineStore } from 'pinia';

let toastId = 0;

export const useUiStore = defineStore('ui', {
  state: () => ({
    toasts: [],
  }),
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
  },
});
