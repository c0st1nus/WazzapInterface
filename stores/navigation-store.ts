"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface NavigationState {
  lastPage: string | null;
}

interface NavigationActions {
  setLastPage: (page: string) => void;
  getLastPage: () => string | null;
  clearLastPage: () => void;
}

type NavigationStore = NavigationState & NavigationActions;

export const useNavigationStore = create<NavigationStore>()(
  persist(
    (set, get) => ({
      // State
      lastPage: null,

      // Actions
      setLastPage: (page) => {
        if (page && page !== "/login" && page !== "/") {
          set({ lastPage: page });
        }
      },

      getLastPage: () => {
        return get().lastPage;
      },

      clearLastPage: () => {
        set({ lastPage: null });
      },
    }),
    {
      name: "wazzap-navigation",
    },
  ),
);
