"use client";

import React, { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

import { getCurrentUser, isAuthenticated } from "@/lib/auth";

interface AuthProviderProps {
  children: React.ReactNode;
}

// Страницы, которые доступны без авторизации
const publicRoutes = ["/login", "/register", "/forgot-password"];

// Страницы, на которые нужно перенаправлять авторизованных пользователей
const authRoutes = ["/login", "/register"];

export function AuthProvider({ children }: AuthProviderProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLoading, setIsLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true);

      try {
        const isPublicRoute = publicRoutes.some((route) =>
          pathname.startsWith(route),
        );
        const isAuthRoute = authRoutes.some((route) =>
          pathname.startsWith(route),
        );
        const authenticated = isAuthenticated();

        if (authenticated) {
          // Проверяем, что токен действительно валидный
          const user = await getCurrentUser();

          if (user && user.id) {
            // Пользователь авторизован и токен валидный
            localStorage.setItem("id", user.id);

            // Если находимся на странице авторизации, перенаправляем в чат
            if (isAuthRoute) {
              router.push("/chat");

              return;
            }
          } else {
            // Токен невалидный, перенаправляем на логин
            if (!isPublicRoute) {
              router.push("/login");

              return;
            }
          }
        } else {
          // Пользователь не авторизован
          if (!isPublicRoute) {
            router.push("/login");

            return;
          }
        }
      } catch {
        // При ошибке перенаправляем на логин, если не на публичной странице
        if (!publicRoutes.some((route) => pathname.startsWith(route))) {
          router.push("/login");

          return;
        }
      } finally {
        setIsLoading(false);
        setIsInitialized(true);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Показываем загрузку только при первой инициализации
  if (!isInitialized && isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-foreground/60">Проверка авторизации...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
