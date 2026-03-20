import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,

      setAuth: (data) =>
        set({
          user: data.user,
          token: data.accessToken,
          refreshToken: data.refreshToken,
        }),

      updateUser: (user) => set({ user }),

      logout: () => set({ user: null, token: null, refreshToken: null }),

      isAdmin:  () => get().user?.role === 'ADMIN',
      isFarmer: () => get().user?.role === 'FARMER',
      isBuyer:  () => get().user?.role === 'BUYER',
    }),
    {
      name: 'agrilive-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
      }),
    }
  )
);
