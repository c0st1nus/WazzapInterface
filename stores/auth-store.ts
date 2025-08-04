"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  getCurrentUser,
  isAuthenticated,
  logout as performLogout,
  getUserId,
  type DirectusUser,
} from "@/lib/auth";

interface AuthState {
  user: DirectusUser | null;
  userId: string | null;
  loading: boolean;
  authenticated: boolean;
  isInitialized: boolean;
}

interface AuthActions {
  setUser: (user: DirectusUser | null) => void;
  setUserId: (userId: string | null) => void;
  setLoading: (loading: boolean) => void;
  setAuthenticated: (authenticated: boolean) => void;
  setIsInitialized: (initialized: boolean) => void;
  checkAuth: () => Promise<void>;
  logout: () => Promise<void>;
  reset: () => void;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // State
      user: null,
      userId: null,
      loading: true,
      authenticated: false,
      isInitialized: false,

      // Actions
      setUser: (user) => set({ user }),
      setUserId: (userId) => set({ userId }),
      setLoading: (loading) => set({ loading }),
      setAuthenticated: (authenticated) => set({ authenticated }),
      setIsInitialized: (initialized) => set({ isInitialized: initialized }),

      checkAuth: async () => {
        set({ loading: true });

        if (isAuthenticated()) {
          try {
            const userData = await getCurrentUser();
            const userIdFromStorage = getUserId();

            set({
              user: userData,
              userId: userIdFromStorage,
              authenticated: !!userData,
              loading: false,
              isInitialized: true,
            });
          } catch {
            set({
              user: null,
              userId: null,
              authenticated: false,
              loading: false,
              isInitialized: true,
            });
          }
        } else {
          set({
            user: null,
            userId: null,
            authenticated: false,
            loading: false,
            isInitialized: true,
          });
        }
      },

      logout: async () => {
        try {
          await performLogout();
          set({
            user: null,
            userId: null,
            authenticated: false,
          });
          window.location.href = "/login";
        } catch {}
      },

      reset: () => {
        set({
          user: null,
          userId: null,
          loading: true,
          authenticated: false,
          isInitialized: false,
        });
      },
    }),
    {
      name: "wazzap-auth",
      partialize: (state) => ({
        userId: state.userId,
        authenticated: state.authenticated,
      }),
    },
  ),
);
