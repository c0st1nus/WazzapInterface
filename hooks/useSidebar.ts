"use client";

import { useEffect } from "react";

import { useSidebarStore } from "@/stores/sidebar-store";

// Custom hook that provides the same interface as the old context
export function useSidebar() {
  const store = useSidebarStore();

  // Initialize sidebar on first use
  useEffect(() => {
    if (!store.isInitialized) {
      const cleanup = store.initializeSidebar();

      return cleanup;
    }
  }, [store.isInitialized, store.initializeSidebar]);

  return {
    isCollapsed: store.isCollapsed,
    isMobileOpen: store.isMobileOpen,
    isMobile: store.isMobile,
    isInitialized: store.isInitialized,
    toggleSidebar: store.toggleSidebar,
    closeMobileSidebar: store.closeMobileSidebar,
  };
}

export default useSidebar;
