import { defineStore } from 'pinia';
import http from '../api/http';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('lib_token') || '',
    role: localStorage.getItem('lib_role') || '',
    user: JSON.parse(localStorage.getItem('lib_user') || 'null')
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
    isAdmin: (state) => Boolean(state.token && state.role === 'admin'),
    isReader: (state) => Boolean(state.token && state.role === 'reader'),
    displayName: (state) => {
      if (!state.user) return '';
      if (state.role === 'admin') return state.user.HoTenNV || 'Quản trị viên';
      return `${state.user.HoLot || ''} ${state.user.Ten || ''}`.trim();
    }
  },
  actions: {
    setSession(token, role, user) {
      this.token = token;
      this.role = role;
      this.user = user;
      localStorage.setItem('lib_token', token);
      localStorage.setItem('lib_role', role);
      localStorage.setItem('lib_user', JSON.stringify(user));
    },
    setUser(user) {
      this.user = user;
      localStorage.setItem('lib_user', JSON.stringify(user));
    },
    async fetchMe() {
      if (!this.token) return;
      try {
        const { data } = await http.get('/auth/me');
        this.role = data.role;
        this.user = data.user;
        localStorage.setItem('lib_role', data.role);
        localStorage.setItem('lib_user', JSON.stringify(data.user));
      } catch (error) {
        this.logout();
      }
    },
    logout() {
      this.token = '';
      this.role = '';
      this.user = null;
      localStorage.removeItem('lib_token');
      localStorage.removeItem('lib_role');
      localStorage.removeItem('lib_user');
    }
  }
});
