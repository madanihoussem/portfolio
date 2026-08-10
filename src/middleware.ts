// src/middleware.ts
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Protéger toutes les routes /api
  if (pathname.startsWith("/api/")) {
    const authHeader = request.headers.get("authorization");
    const token = process.env.API_SECRET_TOKEN;

    if (!authHeader || authHeader !== `Bearer ${token}`) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};