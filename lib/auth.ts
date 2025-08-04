// Utility functions for Directus authentication

export interface DirectusUser {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  role?: string;
  avatar?: string; // URL to the user's avatar
}

export interface DirectusAuthData {
  access_token: string;
  refresh_token: string;
  expires: number;
}

// Get stored access token
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("JWT");
}

// Get stored refresh token
export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("refreshToken");
}

// Check if token is expired
export function isTokenExpired(): boolean {
  if (typeof window === "undefined") return true;

  const expires = localStorage.getItem("expires");
  const jwt = localStorage.getItem("JWT");

  if (!expires || !jwt) return true;

  try {
    const expiresValue = parseInt(expires);

    if (expiresValue < Date.now() / 1000) {
      try {
        const payload = JSON.parse(atob(jwt.split(".")[1]));

        if (payload.exp) {
          return Date.now() >= payload.exp * 1000;
        }
      } catch {
        return false;
      }
    } else {
      // Это абсолютный timestamp
      return Date.now() >= expiresValue * 1000;
    }

    return false;
  } catch {
    return true;
  }
}

// Store auth data
export function storeAuthData(authData: DirectusAuthData): void {
  if (typeof window === "undefined") return;

  localStorage.setItem("JWT", authData.access_token);
  localStorage.setItem("refreshToken", authData.refresh_token);
  localStorage.setItem("expires", authData.expires.toString());
}

// Store user ID (for compatibility with existing code)
export function storeUserId(userId: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem("id", userId);
}

// Get stored user ID
export function getUserId(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("id");
}

// Clear auth data
export function clearAuthData(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem("JWT");
  localStorage.removeItem("refreshToken");
  localStorage.removeItem("expires");
  localStorage.removeItem("id"); // Also clear user ID
}

// Refresh access token
export async function refreshAccessToken(): Promise<DirectusAuthData | null> {
  const refreshToken = getRefreshToken();

  if (!refreshToken) return null;

  try {
    const response = await fetch("/directus/auth/refresh", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        refresh_token: refreshToken,
        mode: "json",
      }),
    });

    if (!response.ok) {
      throw new Error("Failed to refresh token");
    }

    const data = await response.json();

    if (data.data && data.data.access_token) {
      const authData: DirectusAuthData = {
        access_token: data.data.access_token,
        refresh_token: data.data.refresh_token,
        expires: data.data.expires,
      };

      storeAuthData(authData);

      return authData;
    }

    return null;
  } catch {
    clearAuthData();

    return null;
  }
}

// Get current user info
export async function getCurrentUser(): Promise<DirectusUser | null> {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch("/directus/users/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Try to refresh token
        const refreshed = await refreshAccessToken();

        if (refreshed) {
          // Retry with new token
          return getCurrentUser();
        }
      }
      throw new Error("Failed to get user info");
    }

    const data = await response.json();

    return data.data;
  } catch {
    return null;
  }
}

// Logout user
export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken();

  if (refreshToken) {
    try {
      await fetch("/directus/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refresh_token: refreshToken,
          mode: "json",
        }),
      });
    } catch {}
  }

  clearAuthData();
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  const token = getAccessToken();

  return token !== null && !isTokenExpired();
}
