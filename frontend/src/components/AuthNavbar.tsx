"use client";

import Link from "next/link";
import { useAuthContext } from "@/components/AuthProvider";
import { useAuth } from "@/lib/useAuth";

export function AuthNavbar() {
  const { isAuthenticated, isLoading, user } = useAuthContext();
  const { logout } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center gap-4">
        <div className="h-4 w-16 animate-pulse rounded bg-white/10"></div>
        <div className="h-4 w-16 animate-pulse rounded bg-white/10"></div>
      </div>
    );
  }

  if (isAuthenticated && user) {
    return (
      <div className="flex items-center gap-6">
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-300">
          <Link href="/dashboard" className="hover:text-white transition-colors">
            Dashboard
          </Link>
          <Link href="/workspace" className="hover:text-white transition-colors">
            Workspace
          </Link>
          <Link href="/player" className="hover:text-white transition-colors">
            Learn
          </Link>
          <Link href="/study-room" className="hover:text-white transition-colors">
            Study Room
          </Link>
          <Link href="/ai-chat" className="hover:text-white transition-colors">
            AI Chat
          </Link>
          <Link href="/revision-hub" className="hover:text-white transition-colors">
            Revision Hub
          </Link>
          <Link href="/analytics" className="hover:text-white transition-colors">
            Analytics
          </Link>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/profile" className="text-sm text-zinc-300 hover:text-white transition-colors">
            {user.name}
          </Link>
          <button
            onClick={logout}
            className="text-sm text-zinc-400 hover:text-white transition-colors"
          >
            Logout
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <Link
        href="/login"
        className="text-sm text-zinc-300 hover:text-white transition-colors"
      >
        Login
      </Link>
      <Link
        href="/signup"
        className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 transition-colors"
      >
        Sign Up
      </Link>
    </div>
  );
}