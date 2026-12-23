import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../utils/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      profile: null,
      loading: false,
      isAuthenticated: false,

      login: async (phone, password) => {
        set({ loading: true });
        try {
          const res = await api.post('/auth/login', { phone, password });
          const { token, user } = res.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          set({ user, token, isAuthenticated: true, loading: false });
          return { success: true, user };
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      register: async (data) => {
        set({ loading: true });
        try {
          const res = await api.post('/auth/register', data);
          const { token, user } = res.data;
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          set({ user, token, isAuthenticated: true, loading: false });
          return { success: true, user };
        } catch (err) {
          set({ loading: false });
          throw err;
        }
      },

      logout: () => {
        delete api.defaults.headers.common['Authorization'];
        set({ user: null, token: null, profile: null, isAuthenticated: false });
      },

      fetchMe: async () => {
        const { token } = get();
        if (!token) return;
        try {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          const res = await api.get('/auth/me');
          set({ user: res.data.user, profile: res.data.profile, isAuthenticated: true });
        } catch (err) {
          delete api.defaults.headers.common['Authorization'];
          set({ user: null, token: null, profile: null, isAuthenticated: false });
        }
      },

      updateProfile: async (data) => {
        const res = await api.put('/auth/update-profile', data);
        await get().fetchMe();
        return res.data;
      },

      setProfile: (profile) => set({ profile }),
      setUser: (user) => set({ user }),
    }),
    {
      name: 'gramrozgar-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
);

export default useAuthStore;
