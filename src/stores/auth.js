import { defineStore } from 'pinia';
import api from '../services/api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('shop_token') || '',
    user: JSON.parse(localStorage.getItem('shop_user') || 'null'),
    bootstrapped: false,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },
  actions: {
    bootstrap() {
      if (this.bootstrapped) return;
      this.token = localStorage.getItem('shop_token') || '';
      this.user = JSON.parse(localStorage.getItem('shop_user') || 'null');
      this.bootstrapped = true;
    },
    setSession(token, user) {
      this.token = token;
      this.user = user;
      localStorage.setItem('shop_token', token);
      localStorage.setItem('shop_user', JSON.stringify(user));
    },
    async login(payload) {
      const { data } = await api.post('/login', payload);
      this.setSession(data.token, data.user);
      return data;
    },
    async register(payload) {
      const { data } = await api.post('/register', payload);
      this.setSession(data.token, data.user);
      return data;
    },
    async loadUser() {
      if (!this.token) return null;
      const { data } = await api.get('/me');
      this.user = data;
      localStorage.setItem('shop_user', JSON.stringify(data));
      return data;
    },
    async logout() {
      try {
        await api.post('/logout');
      } catch (error) {
        // ignore API logout errors and clear local session
      }
      this.token = '';
      this.user = null;
      localStorage.removeItem('shop_token');
      localStorage.removeItem('shop_user');
    },
  },
});
