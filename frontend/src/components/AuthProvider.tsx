"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useAppStore } from "@/lib/store";

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
  accessToken: string | null;
  refreshToken: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const { accessToken, refreshToken, user } = useAppStore();

  const isAuthenticated = !!accessToken && !!user;

  useEffect(() => {
    // Check if we have stored tokens on mount
    const storedAccessToken = localStorage.getItem("neurolearn_access_token");
    const storedRefreshToken = localStorage.getItem("neurolearn_refresh_token");

    if (storedAccessToken || storedRefreshToken) {
      // If we have tokens, wait for the SessionBootstrap to validate them
      // The loading state will be managed by individual components
      setIsLoading(false);
    } else {
      // No tokens, not loading
      setIsLoading(false);
    }
  }, []);

  // Update loading state when user state changes
  useEffect(() => {
    if (user !== undefined) {
      setIsLoading(false);
    }
  }, [user]);

  const value = {
    isAuthenticated,
    isLoading,
    user,
    accessToken,
    refreshToken
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuthContext must be used within an AuthProvider");
  }
  return context;
}