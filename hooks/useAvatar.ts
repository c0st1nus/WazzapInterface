import { useState, useEffect } from "react";

import { getAccessToken } from "@/lib/auth";

interface UseAvatarResult {
  avatarUrl: string | null;
  loading: boolean;
  error: boolean;
}

export const useAvatar = (avatarId: string | null): UseAvatarResult => {
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!avatarId) {
      setAvatarUrl(null);
      setLoading(false);
      setError(false);

      return;
    }

    let isMounted = true;
    let currentBlobUrl: string | null = null;

    const loadAvatar = async () => {
      const token = getAccessToken();

      if (!token) {
        if (isMounted) {
          setError(true);
          setAvatarUrl(null);
          setLoading(false);
        }

        return;
      }

      if (isMounted) {
        setLoading(true);
        setError(false);
      }

      try {
        const response = await fetch(`/directus/assets/${avatarId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to load avatar: ${response.status}`);
        }

        const blob = await response.blob();

        if (isMounted) {
          // Clean up previous blob URL if it exists
          if (currentBlobUrl) {
            URL.revokeObjectURL(currentBlobUrl);
          }

          currentBlobUrl = URL.createObjectURL(blob);
          setAvatarUrl(currentBlobUrl);
        } else {
          // Component unmounted, clean up blob
          URL.revokeObjectURL(URL.createObjectURL(blob));
        }
      } catch {
        if (isMounted) {
          setError(true);
          setAvatarUrl(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAvatar();

    // Cleanup function
    return () => {
      isMounted = false;
      if (currentBlobUrl) {
        URL.revokeObjectURL(currentBlobUrl);
      }
    };
  }, [avatarId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (avatarUrl && avatarUrl.startsWith("blob:")) {
        URL.revokeObjectURL(avatarUrl);
      }
    };
  }, [avatarUrl]);

  return { avatarUrl, loading, error };
};
