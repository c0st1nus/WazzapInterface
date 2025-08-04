"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Button } from "@heroui/button";
import { Menu, X } from "lucide-react";
import clsx from "clsx";

import { ThemeSwitch } from "./theme-switch";

import { siteConfig } from "@/config/site";
import { useSidebar } from "@/hooks/useSidebar";

interface HeaderProps {
  className?: string;
}

const getPageTitle = (pathname: string): string => {
  // Находим соответствующий элемент в siteConfig
  const findTitle = (
    items: typeof siteConfig.sidebarItems,
    path: string,
  ): string | null => {
    for (const item of items) {
      if (item.href === path) {
        return item.label;
      }
      if (item.children) {
        const childTitle = findTitle(item.children, path);

        if (childTitle) return childTitle;
      }
    }

    return null;
  };

  const title = findTitle(siteConfig.sidebarItems, pathname);

  // Fallback для неизвестных страниц
  if (!title) {
    switch (pathname) {
      case "/":
        return "Главная";
      case "/login":
        return "Вход";
      default:
        return "Страница";
    }
  }

  return title;
};

export const Header: React.FC<HeaderProps> = ({ className }) => {
  const pathname = usePathname();
  const { isMobileOpen, toggleSidebar } = useSidebar();
  const pageTitle = getPageTitle(pathname);

  const handleToggle = () => {
    toggleSidebar();
  };

  return (
    <header
      className={clsx(
        "sticky top-0 z-40 w-full bg-background/80 backdrop-blur-sm border-b border-divider",
        className,
      )}
    >
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        {/* Left side - Menu button and page title */}
        <div className="flex items-center space-x-4">
          <Button
            isIconOnly
            className="md:hidden"
            size="sm"
            variant="light"
            onClick={handleToggle}
          >
            {isMobileOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>

          {/* Desktop sidebar toggle */}
          <Button
            isIconOnly
            className="hidden md:flex"
            size="sm"
            variant="light"
            onClick={handleToggle}
          >
            <Menu className="w-5 h-5" />
          </Button>

          <h1 className="text-xl font-semibold text-default-900 truncate">
            {pageTitle}
          </h1>
        </div>

        {/* Right side - Theme switch and other controls */}
        <div className="flex items-center space-x-2">
          <ThemeSwitch />

          {/* Placeholder for future buttons */}
          {/* Здесь можно добавить другие элементы управления */}
        </div>
      </div>
    </header>
  );
};

export default Header;
