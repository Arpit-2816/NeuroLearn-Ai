"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAppStore } from "@/lib/store";

export function useAuth() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);

  const { accessToken, refreshToken, user, setAccessToken, setRefreshToken, setUser } = useAppStore();

  const isAuthenticated = !!accessToken && !!user;

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check localStorage first
        const storedAccessToken = localStorage.getItem("neurolearn_access_token");
        const storedRefreshToken = localStorage.getItem("neurolearn_refresh_token");

        if (storedAccessToken) {
          setAccessToken(storedAccessToken);
        }
        if (storedRefreshToken) {
          setRefreshToken(storedRefreshToken);
        }

        // If we have a token, try to fetch user data
        if (storedAccessToken) {
          // This will be handled by SessionBootstrap component
          // We just wait for the user state to be set
          const checkUser = () => {
            if (user !== null) {
              setIsLoading(false);
            } else {
              // Wait a bit more for user data
              setTimeout(checkUser, 100);
            }
          };
          checkUser();
        } else {
          setIsLoading(false);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
        setIsLoading(false);
      }
    };

    checkAuth();
  }, [setAccessToken, setRefreshToken, user]);

  const login = (accessToken: string, refreshToken: string, userData: any) => {
    setAccessToken(accessToken);
    setRefreshToken(refreshToken);
    setUser(userData);

    localStorage.setItem("neurolearn_access_token", accessToken);
    localStorage.setItem("neurolearn_refresh_token", refreshToken);
    document.cookie = `neurolearn_access_token=${accessToken}; Path=/; Max-Age=86400; SameSite=Lax`;

    // Redirect to intended page or dashboard
    const redirect = searchParams.get("redirect");
    if (redirect) {
      router.push(redirect);
    } else {
      router.push("/dashboard");
    }
  };

  const logout = () => {
    setAccessToken(null);
    setRefreshToken(null);
    setUser(null);

    localStorage.removeItem("neurolearn_access_token");
    localStorage.removeItem("neurolearn_refresh_token");
    document.cookie = "neurolearn_access_token=; Path=/; Max-Age=0; SameSite=Lax";

    router.push("/login");
  };

  const redirectToLogin = (currentPath?: string) => {
    const redirectPath = currentPath || window.location.pathname + window.location.search;
    router.push(`/login?redirect=${encodeURIComponent(redirectPath)}`);
  };

  return {
    isAuthenticated,
    isLoading,
    user,
    accessToken,
    refreshToken,
    login,
    logout,
    redirectToLogin
  };
}