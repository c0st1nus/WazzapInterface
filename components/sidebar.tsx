"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@heroui/button";
import { ChevronDown, ChevronRight, X } from "lucide-react";
import clsx from "clsx";

import { ProfileFooter } from "./profile-footer";

import { siteConfig, type SidebarItem } from "@/config/site";
import { useSidebar } from "@/hooks/useSidebar";
import useClickOutside from "@/hooks/useClickOutside";

interface SidebarProps {
  className?: string;
}

interface SidebarItemComponentProps {
  item: SidebarItem;
  level?: number;
  isExpanded?: boolean;
  onToggle?: () => void;
}

const SidebarItemComponent: React.FC<SidebarItemComponentProps> = ({
  item,
  level = 0,
  isExpanded = false,
  onToggle,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [expandedChildren, setExpandedChildren] = useState<string[]>([]);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.href;
  const IconComponent = item.icon;

  const toggleChild = (childLabel: string) => {
    setExpandedChildren((prev) =>
      prev.includes(childLabel)
        ? prev.filter((label) => label !== childLabel)
        : [...prev, childLabel],
    );
  };

  const handleClick = () => {
    if (item.href) {
      router.push(item.href);
    }
    if (hasChildren && onToggle) {
      onToggle();
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleClick();
    }
  };

  return (
    <>
      <div
        className={clsx(
          "flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-200 cursor-pointer group",
          {
            "bg-primary/10 text-primary": isActive,
            "text-default-600 hover:text-default-900 hover:bg-default-100":
              !isActive,
            "ml-4": level > 0,
          },
        )}
        role="button"
        style={{ paddingLeft: `${12 + level * 16}px` }}
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        {IconComponent && (
          <IconComponent
            className={clsx("w-5 h-5 mr-3 transition-colors duration-200", {
              "text-primary": isActive,
              "text-default-400 group-hover:text-default-600": !isActive,
            })}
          />
        )}

        <span className="flex-1 truncate">{item.label}</span>

        {item.badge && (
          <span
            className={clsx("ml-2 px-2 py-0.5 text-xs rounded-full", {
              "bg-primary text-primary-foreground": isActive,
              "bg-default-200 text-default-600": !isActive,
            })}
          >
            {item.badge}
          </span>
        )}

        {hasChildren && (
          <div className="ml-2">
            {isExpanded ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </div>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="mt-1 space-y-1">
          {item.children!.map((child, index) => (
            <SidebarItemComponent
              key={`${child.label}-${index}`}
              isExpanded={expandedChildren.includes(child.label)}
              item={child}
              level={level + 1}
              onToggle={() => toggleChild(child.label)}
            />
          ))}
        </div>
      )}
    </>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({ className }) => {
  const {
    isCollapsed,
    isMobileOpen,
    isMobile,
    isInitialized,
    closeMobileSidebar,
  } = useSidebar();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const toggleItem = (itemLabel: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemLabel)
        ? prev.filter((label) => label !== itemLabel)
        : [...prev, itemLabel],
    );
  };

  // Обработчик клика вне области (только для мобильных)
  const sidebarRef = useClickOutside(() => {
    if (isMobile && isMobileOpen) {
      closeMobileSidebar();
    }
  });

  // Не показываем сайдбар до инициализации
  if (!isInitialized) {
    return null;
  }

  const isVisible = (!isCollapsed && !isMobile) || (isMobile && isMobileOpen);

  return (
    <>
      {/* Mobile overlay */}
      {isMobile && isMobileOpen && (
        <div
          aria-label="Close sidebar"
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          role="button"
          tabIndex={0}
          onClick={closeMobileSidebar}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              closeMobileSidebar();
            }
          }}
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={clsx(
          "fixed left-0 top-0 z-50 h-full bg-background border-r border-divider transition-all duration-300 ease-in-out flex flex-col",
          {
            "w-64 translate-x-0": isVisible,
            "-translate-x-full": !isVisible,
          },
          className,
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-divider min-h-[73px]">
          <h2 className="text-lg font-semibold text-default-900 truncate">
            {siteConfig.name}
          </h2>

          {/* Кнопка закрытия для мобильных */}
          {isMobile && (
            <Button
              isIconOnly
              className="ml-auto"
              size="sm"
              variant="light"
              onClick={closeMobileSidebar}
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2">
          <div className="space-y-1">
            {siteConfig.sidebarItems.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                role="button"
                tabIndex={0}
                onClick={() => isMobile && closeMobileSidebar()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    isMobile && closeMobileSidebar();
                  }
                }}
              >
                <SidebarItemComponent
                  isExpanded={expandedItems.includes(item.label)}
                  item={item}
                  onToggle={() => toggleItem(item.label)}
                />
              </div>
            ))}
          </div>
        </nav>

        {/* Profile Footer */}
        <ProfileFooter />
      </aside>
    </>
  );
};

export default Sidebar;
