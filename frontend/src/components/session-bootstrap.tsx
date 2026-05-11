"use client";

import { useEffect } from "react";

import {
  api,
  bootstrapSession
} from "@/lib/api";

import { useAppStore } from "@/lib/store";

export function SessionBootstrap() {
  const setUser = useAppStore(
    (s) => s.setUser
  );

  useEffect(() => {
    async function initializeAuth() {
      try {
        bootstrapSession();

        const accessToken =
          localStorage.getItem(
            "neurolearn_access_token"
          );

        if (!accessToken) {
          setUser(null);
          return;
        }

        const { data } =
          await api.get("/auth/me");

        setUser(data);
      } catch (error) {
        console.warn(
          "Failed to initialize auth:",
          error
        );

        localStorage.removeItem(
          "neurolearn_access_token"
        );

        localStorage.removeItem(
          "neurolearn_refresh_token"
        );

        setUser(null);
      }
    }

    initializeAuth();
  }, []);

  return null;
}