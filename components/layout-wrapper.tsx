"use client";

import React from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import clsx from "clsx";

import Header from "./header";
import GlobalSwipeHandler from "./global-swipe-handler";

import { useSidebar } from "@/hooks/useSidebar";

// Динамическая загрузка сайдбара для оптимизации
const Sidebar = dynamic(() => import("./sidebar"), {
  ssr: false,
  loading: () => <div className="w-64 bg-default-50 animate-pulse" />,
});

interface LayoutWrapperProps {
  children: React.ReactNode;
}

const LayoutContent: React.FC<LayoutWrapperProps> = ({ children }) => {
  const pathname = usePathname();
  const { isCollapsed, isInitialized } = useSidebar();

  // Страницы, на которых не нужно показывать сайдбар и header
  const noSidebarPages = ["/login"];
  const shouldShowSidebar = !noSidebarPages.includes(pathname);

  // Страницы, которые должны занимать всю высоту и ширину без паддингов
  const fullScreenPages = ["/chat"];
  const isFullScreenPage = fullScreenPages.includes(pathname);

  if (!shouldShowSidebar) {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />

      {/* Main content area */}
      <div
        className={clsx(
          "flex-1 flex flex-col overflow-hidden transition-all duration-300",
          {
            "ml-0 md:ml-64": isInitialized && !isCollapsed,
            "ml-0": !isInitialized || isCollapsed,
          },
        )}
      >
        <Header />

        <main className="flex-1 overflow-y-auto bg-background">
          {isFullScreenPage ? (
            children
          ) : (
            <div className="container mx-auto max-w-7xl">{children}</div>
          )}
        </main>
      </div>

      {/* Глобальный обработчик свайпов */}
      <GlobalSwipeHandler />
    </div>
  );
};

export const LayoutWrapper: React.FC<LayoutWrapperProps> = ({ children }) => {
  return <LayoutContent>{children}</LayoutContent>;
};

export default LayoutWrapper;
