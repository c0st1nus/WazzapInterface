"use client";

import React, { useEffect, useState } from "react";
import axios from "axios";

import { useAuth } from "@/hooks/useAuth";
import { getAccessToken } from "@/lib/auth";
import { clearWazzapCache } from "@/components/service-worker-provider";

export default function WazzapChatPage() {
  const { userId, loading: authLoading } = useAuth();
  const [frameSrc, setFrameSrc] = useState<string>("");
  const [ID, setID] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const cachedFrameSrc = sessionStorage.getItem("wazzapFrameSrc");

    if (cachedFrameSrc) {
      setFrameSrc(cachedFrameSrc);
      setLoading(false);

      return;
    }

    if (authLoading || !userId) return;

    const accessToken = getAccessToken();

    if (!accessToken) {
      setError("Authentication token not found.");
      setLoading(false);

      return;
    }

    axios
      .get(`/directus/items/wazzap_users?filter[related_user][_eq]=${userId}`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      })
      .then((response) => {
        if (response.data.data.length > 0) {
          const user = response.data.data[0];

          setID(user.id.toString());
          setName(user.name.toString());
          axios
            .get(
              `/directus/items/wazzap_subcompanies?filter[id][_eq]=${user.related_subcompany}`,
              {
                headers: {
                  Authorization: `Bearer ${accessToken}`,
                  "Content-Type": "application/json",
                },
              },
            )
            .then((subcompanyResponse) => {
              if (subcompanyResponse.data.data.length > 0) {
                const subcompany = subcompanyResponse.data.data[0];

                setApiKey(subcompany.api_key.toString());
              } else {
                setError(
                  `Subcompany not found for user: ${user.related_subcompany}`,
                );
                setApiKey("");
              }
            });
        } else {
          setError("Wazzap user not found.");
        }
      })
      .catch(() => {
        setError("Failed to fetch Wazzap user data.");
        setID("");
        setName("");
      });
  }, [userId, authLoading]);

  useEffect(() => {
    const loadFrame = async () => {
      if (!ID || !name || !apiKey) {
        if (!authLoading && !error) {
          // Don't set loading to false until we know we have everything or there's an error
        } else {
          setLoading(false);
        }

        return;
      }

      try {
        const response = await axios.post(
          "https://api.wazzup24.com/v3/iframe",
          {
            user: {
              id: ID,
              name,
            },
            scope: "global",
          },
          {
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
          },
        );

        setFrameSrc(response.data.url);
        sessionStorage.setItem("wazzapFrameSrc", response.data.url);
      } catch {
        setError("Failed to load Wazzap iframe.");
      } finally {
        setLoading(false);
      }
    };

    if (ID && name && apiKey) {
      loadFrame();
    } else if (error) {
      setLoading(false);
    }
  }, [ID, name, apiKey, authLoading, error]);

  const handleClearCache = async () => {
    setLoading(true);
    setError(null);
    
    // Очищаем кеш Service Worker
    await clearWazzapCache();
    
    // Очищаем sessionStorage
    sessionStorage.removeItem("wazzapFrameSrc");
    
    // Перезагружаем страницу для получения свежих данных
    window.location.reload();
  };

  if (loading || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-foreground/60">Загрузка чата...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center text-danger">
          <p>Ошибка: {error}</p>
          <p>Пожалуйста, обратитесь в поддержку.</p>
          <button
            className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
            onClick={handleClearCache}
          >
            Очистить кеш и перезагрузить
          </button>
        </div>
      </div>
    );
  }

  if (!frameSrc) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-foreground/60">
            Не удалось загрузить чат. Возможно, у вас нет доступа.
          </p>
        </div>
      </div>
    );
  }

  return (
    <iframe
      className="h-full w-full border-0 dark:invert dark:hue-rotate-180"
      src={frameSrc}
      title="Wazzap IFrame"
    />
  );
}
