"use client";

import React, { useState } from "react";
import { Form } from "@heroui/form";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { Card, CardBody, CardHeader } from "@heroui/card";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

import { storeAuthData, storeUserId, type DirectusAuthData } from "@/lib/auth";

export default function LoginPage() {
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleVisibility = () => setIsVisible(!isVisible);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    try {
      // Отправляем запрос к Directus API через проксированный путь
      const response = await fetch("/directus/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          mode: "json", // Получаем токены в JSON ответе
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Неверный email или пароль");
        } else if (response.status === 404) {
          throw new Error("Пользователь не найден");
        } else {
          throw new Error("Ошибка сервера. Попробуйте позже");
        }
      }

      const data = await response.json();

      if (data.data && data.data.access_token) {
        // Сохраняем токены используя utility функцию
        const authData: DirectusAuthData = {
          access_token: data.data.access_token,
          refresh_token: data.data.refresh_token,
          expires: data.data.expires,
        };

        storeAuthData(authData);

        // Получаем информацию о пользователе и сохраняем ID
        try {
          const userResponse = await fetch("/directus/users/me", {
            headers: {
              Authorization: `Bearer ${data.data.access_token}`,
            },
          });

          if (userResponse.ok) {
            const userData = await userResponse.json();

            if (userData.data && userData.data.id) {
              storeUserId(userData.data.id);
            }
          }
        } catch {}

        // Успешная авторизация - редирект на главную страницу
        window.location.href = "/";
      } else {
        throw new Error("Неверный ответ сервера");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Произошла ошибка при входе",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex items-center justify-center p-4 overflow-hidden">
      <div className="w-full max-w-sm sm:max-w-md">
        <Card className="shadow-xl border border-divider w-full">
          <CardHeader className="flex flex-col gap-2 pb-4 sm:pb-6 px-4 sm:px-6 pt-6">
            <h1 className="text-xl sm:text-2xl font-bold text-center text-foreground">
              Добро пожаловать
            </h1>
            <p className="text-xs sm:text-sm text-foreground/60 text-center">
              Войдите в свой аккаунт
            </p>
          </CardHeader>

          <CardBody className="px-4 sm:px-6 pb-6 sm:pb-8">
            {error && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Form
              className="flex flex-col gap-3 sm:gap-4"
              validationBehavior="native"
              onSubmit={handleSubmit}
            >
              <Input
                isRequired
                classNames={{
                  input: "text-sm",
                  inputWrapper: "group-data-[focus=true]:border-primary",
                }}
                color="primary"
                errorMessage="Пожалуйста, введите корректный email адрес"
                label="Email"
                name="email"
                placeholder="Введите ваш email"
                startContent={
                  <Mail
                    className="text-default-400 pointer-events-none flex-shrink-0"
                    size={16}
                  />
                }
                type="email"
                variant="bordered"
              />

              <Input
                isRequired
                classNames={{
                  input: "text-sm",
                  inputWrapper: "group-data-[focus=true]:border-primary",
                }}
                color="primary"
                endContent={
                  <button
                    aria-label="toggle password visibility"
                    className="focus:outline-none"
                    type="button"
                    onClick={toggleVisibility}
                  >
                    {isVisible ? (
                      <EyeOff
                        className="text-default-400 pointer-events-none"
                        size={16}
                      />
                    ) : (
                      <Eye
                        className="text-default-400 pointer-events-none"
                        size={16}
                      />
                    )}
                  </button>
                }
                errorMessage="Пароль должен содержать минимум 6 символов"
                label="Пароль"
                minLength={6}
                name="password"
                placeholder="Введите ваш пароль"
                startContent={
                  <Lock
                    className="text-default-400 pointer-events-none flex-shrink-0"
                    size={16}
                  />
                }
                type={isVisible ? "text" : "password"}
                variant="bordered"
              />

              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center">
                  <input
                    className="mr-2 rounded border-default-300 text-primary focus:ring-primary"
                    type="checkbox"
                  />
                  <span className="text-sm text-foreground/60">
                    Запомнить меня
                  </span>
                </label>
              </div>

              <Button
                className="w-full font-medium"
                color="primary"
                isLoading={isLoading}
                radius="md"
                size="lg"
                type="submit"
              >
                {isLoading ? "Вход..." : "Войти"}
              </Button>
            </Form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
