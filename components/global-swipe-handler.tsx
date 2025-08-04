"use client";

import React, { useEffect } from "react";

import { useSidebar } from "@/hooks/useSidebar";

export const GlobalSwipeHandler: React.FC = () => {
  const {
    isCollapsed,
    isMobile,
    isMobileOpen,
    toggleSidebar,
    closeMobileSidebar,
  } = useSidebar();

  useEffect(() => {
    let touchStart: { x: number; y: number; time: number } | null = null;
    let mouseStart: { x: number; y: number; time: number } | null = null;
    let isMouseDragging = false;

    const handleTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];

      touchStart = {
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now(),
      };

      // Предотвращаем выделение текста во время свайпа
      document.body.style.userSelect = "none";
      document.body.style.webkitUserSelect = "none";
    };

    const handleMouseDown = (e: MouseEvent) => {
      // Только если это не мобильное устройство
      if (window.innerWidth >= 768) {
        mouseStart = {
          x: e.clientX,
          y: e.clientY,
          time: Date.now(),
        };
        isMouseDragging = true;

        // Предотвращаем выделение текста во время drag
        document.body.style.userSelect = "none";
        document.body.style.webkitUserSelect = "none";
        e.preventDefault();
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!touchStart) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;

      // Предотвращаем скролл во время горизонтального свайпа
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        e.preventDefault();
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!mouseStart || !isMouseDragging) return;

      const deltaX = e.clientX - mouseStart.x;
      const deltaY = e.clientY - mouseStart.y;

      // Предотвращаем стандартное поведение браузера во время drag
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 10) {
        e.preventDefault();
      }
    };

    const processSwipe = (
      deltaX: number,
      deltaY: number,
      deltaTime: number,
    ) => {
      const velocityX = Math.abs(deltaX) / deltaTime;
      const threshold = 50;
      const velocity = 0.3;

      // Обрабатываем только горизонтальные свайпы
      if (
        Math.abs(deltaX) > threshold &&
        velocityX > velocity &&
        Math.abs(deltaX) > Math.abs(deltaY)
      ) {
        if (deltaX > 0) {
          // Свайп вправо - открываем сайдбар
          if (isMobile) {
            if (!isMobileOpen) {
              toggleSidebar();
            }
          } else {
            if (isCollapsed) {
              toggleSidebar();
            }
          }
        } else {
          // Свайп влево - закрываем сайдбар
          if (isMobile) {
            if (isMobileOpen) {
              closeMobileSidebar();
            }
          } else {
            if (!isCollapsed) {
              toggleSidebar();
            }
          }
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (!touchStart) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStart.x;
      const deltaY = touch.clientY - touchStart.y;
      const deltaTime = Date.now() - touchStart.time;

      // Восстанавливаем выделение текста
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";

      processSwipe(deltaX, deltaY, deltaTime);
      touchStart = null;
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (!mouseStart || !isMouseDragging) return;

      const deltaX = e.clientX - mouseStart.x;
      const deltaY = e.clientY - mouseStart.y;
      const deltaTime = Date.now() - mouseStart.time;

      // Восстанавливаем выделение текста
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";

      processSwipe(deltaX, deltaY, deltaTime);

      mouseStart = null;
      isMouseDragging = false;
    };

    // Добавляем обработчики событий
    document.addEventListener("touchstart", handleTouchStart, {
      passive: false,
    });
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    // Обработчики для мыши (только на десктопе)
    document.addEventListener("mousedown", handleMouseDown, { passive: false });
    document.addEventListener("mousemove", handleMouseMove, { passive: false });
    document.addEventListener("mouseup", handleMouseUp, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);

      // Восстанавливаем выделение текста при размонтировании
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";
    };
  }, [isCollapsed, isMobile, isMobileOpen, toggleSidebar, closeMobileSidebar]);

  return null; // Этот компонент не рендерит ничего
};

export default GlobalSwipeHandler;
