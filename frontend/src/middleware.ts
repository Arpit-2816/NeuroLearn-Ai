import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const protectedRoutes = [
  "/dashboard",
  "/workspace",
  "/player",
  "/analytics",
  "/revision-hub",
  "/study-room",
  "/profile",
  "/settings"
];

const authRoutes = ["/login", "/signup", "/forgot-password", "/reset-password"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("neurolearn_access_token")?.value;
  const { pathname, searchParams } = request.nextUrl;

  // Check if accessing protected route without token
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));
  if (isProtected && !token) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ""));
    return NextResponse.redirect(loginUrl);
  }

  // Prevent authenticated users from accessing auth routes
  if (authRoutes.some((route) => pathname.startsWith(route)) && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/workspace/:path*",
    "/player/:path*",
    "/analytics/:path*",
    "/revision-hub/:path*",
    "/study-room/:path*",
    "/profile/:path*",
    "/settings/:path*",
    "/login",
    "/signup",
    "/forgot-password",
    "/reset-password"
  ]
};
