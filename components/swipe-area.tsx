"use client";

import React from "react";

import useSwipe from "@/hooks/useSwipe";
import { useSidebar } from "@/hooks/useSidebar";

interface SwipeAreaProps {
  children: React.ReactNode;
  className?: string;
}

export const SwipeArea: React.FC<SwipeAreaProps> = ({
  children,
  className,
}) => {
  const { isCollapsed, isMobile, toggleSidebar } = useSidebar();

  const swipeHandlers = useSwipe(
    {
      onSwipeRight: () => {
        // Открываем сайдбар при свайпе вправо только если он закрыт
        if ((isCollapsed && !isMobile) || (isMobile && !isCollapsed)) {
          toggleSidebar();
        }
      },
    },
    {
      threshold: 100, // Больший порог для открытия
      velocity: 0.5, // Большая скорость для открытия
    },
  );

  return (
    <div className={className} {...swipeHandlers}>
      {children}
    </div>
  );
};

export default SwipeArea;
