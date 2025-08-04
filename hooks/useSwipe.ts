"use client";

import { useCallback, useRef, useState } from "react";

interface SwipeHandlers {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
}

interface SwipeOptions {
  threshold?: number; // Минимальное расстояние для свайпа (в пикселях)
  velocity?: number; // Минимальная скорость свайпа
}

export const useSwipe = (
  handlers: SwipeHandlers,
  options: SwipeOptions = {},
) => {
  const { threshold = 50, velocity = 0.3 } = options;
  const touchStart = useRef<{ x: number; y: number; time: number } | null>(
    null,
  );
  const [isSwiping, setIsSwiping] = useState(false);

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    const touch = e.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
    setIsSwiping(false);

    // Предотвращаем выделение текста во время свайпа
    document.body.style.userSelect = "none";
    document.body.style.webkitUserSelect = "none";
  }, []);

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStart.current) return;

      const touch = e.touches[0];
      const deltaX = touch.clientX - touchStart.current.x;
      const deltaY = touch.clientY - touchStart.current.y;

      // Определяем, является ли это свайпом (больше порогового расстояния)
      if (Math.abs(deltaX) > threshold || Math.abs(deltaY) > threshold) {
        setIsSwiping(true);
      }
    },
    [threshold],
  );

  const onTouchEnd = useCallback(
    (e: React.TouchEvent) => {
      if (!touchStart.current) return;

      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStart.current.x;
      const deltaY = touch.clientY - touchStart.current.y;
      const deltaTime = Date.now() - touchStart.current.time;

      const velocityX = Math.abs(deltaX) / deltaTime;
      const velocityY = Math.abs(deltaY) / deltaTime;

      // Восстанавливаем выделение текста
      document.body.style.userSelect = "";
      document.body.style.webkitUserSelect = "";

      // Проверяем, достиг ли свайп порогового расстояния и скорости
      if (Math.abs(deltaX) > threshold && velocityX > velocity) {
        if (deltaX > 0) {
          handlers.onSwipeRight?.();
        } else {
          handlers.onSwipeLeft?.();
        }
      } else if (Math.abs(deltaY) > threshold && velocityY > velocity) {
        if (deltaY > 0) {
          handlers.onSwipeDown?.();
        } else {
          handlers.onSwipeUp?.();
        }
      }

      touchStart.current = null;
      setIsSwiping(false);
    },
    [handlers, threshold, velocity],
  );

  return {
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    isSwiping,
  };
};

export default useSwipe;
