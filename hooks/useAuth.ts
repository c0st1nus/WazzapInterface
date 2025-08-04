"use client";

import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth-store";

export function useAuth() {
  const store = useAuthStore();

  useEffect(() => {
    if (!store.isInitialized) {
      store.checkAuth();
    }
  }, [store.isInitialized, store.checkAuth]);

  return {
    user: store.user,
    userId: store.userId,
    loading: store.loading,
    authenticated: store.authenticated,
    logout: store.logout,
    refetch: store.checkAuth,
  };
}
