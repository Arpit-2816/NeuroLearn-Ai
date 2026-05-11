import axios from "axios";
import { useAppStore } from "./store";

export const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8080/api"
});

export function setAccessToken(
  token: string
) {
  api.defaults.headers.common.Authorization = `Bearer ${token}`;
}

export function clearAccessToken() {
  delete api.defaults.headers.common
    .Authorization;
}

export function bootstrapSession() {
  if (typeof window === "undefined")
    return;

  const accessToken =
    localStorage.getItem(
      "neurolearn_access_token"
    );

  const refreshToken =
    localStorage.getItem(
      "neurolearn_refresh_token"
    );

  if (accessToken) {
    setAccessToken(accessToken);

    useAppStore
      .getState()
      .setAccessToken(accessToken);
  }

  if (refreshToken) {
    useAppStore
      .getState()
      .setRefreshToken(refreshToken);
  }
}

export type TranscriptChunk = {
  id: string;
  text: string;
  startSec: number;
  endSec: number;
};

export async function translateTranscript(
  chunks: TranscriptChunk[],
  targetLanguage: "Hindi" | "English"
) {
  const { data } = await api.post(
    "/learning/translate",
    {
      chunks,
      targetLanguage
    }
  );

  return data.translatedChunks as TranscriptChunk[];
}

let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const status =
      error?.response?.status;

    const original = error.config;

    if (status === 401) {
      if (
        original?._retry ||
        isRefreshing
      ) {
        localStorage.removeItem(
          "neurolearn_access_token"
        );

        localStorage.removeItem(
          "neurolearn_refresh_token"
        );

        document.cookie =
          "neurolearn_access_token=; Path=/; Max-Age=0; SameSite=Lax";

        useAppStore
          .getState()
          .setAccessToken(null);

        useAppStore
          .getState()
          .setRefreshToken(null);

        useAppStore
          .getState()
          .setUser(null);

        clearAccessToken();

        if (
          typeof window !==
            "undefined" &&
          !window.location.pathname.includes(
            "/login"
          ) &&
          !window.location.pathname.includes(
            "/signup"
          )
        ) {
          const currentPath =
            window.location.pathname +
            window.location.search;

          window.location.href =
            `/login?redirect=${encodeURIComponent(
              currentPath
            )}`;
        }

        throw error;
      }

      const refreshToken =
        useAppStore
          .getState()
          .refreshToken ||
        localStorage.getItem(
          "neurolearn_refresh_token"
        );

      if (!refreshToken)
        throw error;

      isRefreshing = true;

      try {
        const { data } =
          await api.post(
            "/auth/refresh",
            {
              refreshToken
            }
          );

        original._retry = true;

        setAccessToken(
          data.accessToken
        );

        localStorage.setItem(
          "neurolearn_access_token",
          data.accessToken
        );

        localStorage.setItem(
          "neurolearn_refresh_token",
          data.refreshToken
        );

        document.cookie = `neurolearn_access_token=${data.accessToken}; Path=/; Max-Age=86400; SameSite=Lax`;

        useAppStore
          .getState()
          .setAccessToken(
            data.accessToken
          );

        useAppStore
          .getState()
          .setRefreshToken(
            data.refreshToken
          );

        isRefreshing = false;

        return api(original);
      } catch (refreshError) {
        isRefreshing = false;

        localStorage.removeItem(
          "neurolearn_access_token"
        );

        localStorage.removeItem(
          "neurolearn_refresh_token"
        );

        document.cookie =
          "neurolearn_access_token=; Path=/; Max-Age=0; SameSite=Lax";

        useAppStore
          .getState()
          .setAccessToken(null);

        useAppStore
          .getState()
          .setRefreshToken(null);

        useAppStore
          .getState()
          .setUser(null);

        clearAccessToken();

        if (
          typeof window !==
            "undefined" &&
          !window.location.pathname.includes(
            "/login"
          ) &&
          !window.location.pathname.includes(
            "/signup"
          )
        ) {
          const currentPath =
            window.location.pathname +
            window.location.search;

          window.location.href =
            `/login?redirect=${encodeURIComponent(
              currentPath
            )}`;
        }

        throw refreshError;
      }
    }

    throw error;
  }
);

if (typeof window !== "undefined") {
  bootstrapSession();
}