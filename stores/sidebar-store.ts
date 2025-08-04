"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SidebarState {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  isMobile: boolean;
  isInitialized: boolean;
}

interface SidebarActions {
  setIsCollapsed: (collapsed: boolean) => void;
  setIsMobileOpen: (open: boolean) => void;
  setIsMobile: (mobile: boolean) => void;
  setIsInitialized: (initialized: boolean) => void;
  toggleSidebar: () => void;
  closeMobileSidebar: () => void;
  initializeSidebar: () => void;
}

type SidebarStore = SidebarState & SidebarActions;

export const useSidebarStore = create<SidebarStore>()(
  persist(
    (set, get) => ({
      // State
      isCollapsed: true,
      isMobileOpen: false,
      isMobile: true,
      isInitialized: false,

      // Actions
      setIsCollapsed: (collapsed) => set({ isCollapsed: collapsed }),
      setIsMobileOpen: (open) => set({ isMobileOpen: open }),
      setIsMobile: (mobile) => set({ isMobile: mobile }),
      setIsInitialized: (initialized) => set({ isInitialized: initialized }),

      toggleSidebar: () => {
        const { isMobile } = get();

        if (isMobile) {
          set((state) => {
            const newMobileOpen = !state.isMobileOpen;

            return { isMobileOpen: newMobileOpen };
          });
        } else {
          set((state) => {
            const newCollapsed = !state.isCollapsed;

            return { isCollapsed: newCollapsed };
          });
        }
      },

      closeMobileSidebar: () => {
        const { isMobile } = get();

        if (isMobile) {
          set({ isMobileOpen: false });
        }
      },

      initializeSidebar: () => {
        const checkIsMobile = () => {
          const mobile = window.innerWidth < 768;
          const { isInitialized } = get();

          set({ isMobile: mobile });

          if (!isInitialized) {
            // Первая инициализация
            if (mobile) {
              // На мобильных устройствах сайдбар закрыт
              set({
                isMobileOpen: false,
                isCollapsed: true,
                isInitialized: true,
              });
            } else {
              // На десктопе состояние уже сохранено в persist
              set({ isInitialized: true });
            }
          } else {
            // Последующие изменения размера окна
            if (mobile) {
              set({ isMobileOpen: false });
            }
          }
        };

        checkIsMobile();

        const handleResize = () => checkIsMobile();

        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
      },
    }),
    {
      name: "wazzap-sidebar",
      partialize: (state) => ({
        isCollapsed: state.isCollapsed,
      }),
    },
  ),
);
