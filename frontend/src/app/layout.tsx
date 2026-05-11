import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthProvider";
import { AuthNavbar } from "@/components/AuthNavbar";
import { SessionBootstrap } from "@/components/session-bootstrap";

export const metadata: Metadata = {
  title: "NeuroLearn AI - Your Adaptive AI Learning Companion",
  description: "AI-native adaptive LMS with contextual tutoring and revision intelligence."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <SessionBootstrap />
          <header className="sticky top-0 z-30 border-b border-white/10 bg-[#050816cc] backdrop-blur">
            <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
              <Link href="/" className="text-lg font-semibold text-white">
                NeuroLearn <span className="text-cyan-400">AI</span>
              </Link>
              <AuthNavbar />
            </nav>
          </header>
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}
