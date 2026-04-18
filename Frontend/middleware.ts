import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PROTECTED_ROUTES = [
  "/dashboard",
  "/onboarding",
  "/explore",
  "/create-request",
  "/requests",
  "/messages",
  "/leaderboard",
  "/ai-center",
  "/notifications",
  "/profile",
  "/admin",
];
const AUTH_ROUTES = ["/auth"];

export function middleware(request: NextRequest) {
  const token = request.cookies.get("helplytics_session")?.value;
  const { pathname } = request.nextUrl;

  // Check if the route is protected
  const isProtectedRoute = PROTECTED_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  // Check if the route is an auth route (login/signup)
  const isAuthRoute = AUTH_ROUTES.some((route) =>
    pathname.startsWith(route)
  );

  if (isProtectedRoute && !token) {
    // Redirect to login if trying to access protected route without token
    const url = new URL("/auth", request.url);
    return NextResponse.redirect(url);
  }

  if (isAuthRoute && token) {
    // Redirect to dashboard if trying to access auth routes while logged in
    const url = new URL("/dashboard", request.url);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    "/auth",
    "/dashboard/:path*",
    "/onboarding",
    "/explore",
    "/create-request",
    "/requests/:path*",
    "/messages",
    "/leaderboard",
    "/ai-center",
    "/notifications",
    "/profile",
    "/admin",
  ],
};
