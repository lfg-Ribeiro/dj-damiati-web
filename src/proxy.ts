import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth.config";

const { auth } = NextAuth(authConfig);

/**
 * Primeira barreira: manda quem não tem sessão para o login. A checagem que vale de fato
 * (conta ativa e role) acontece no servidor, em requireUser/requireRole/authorize.
 */
export const proxy = auth((request) => {
  const { pathname, search } = request.nextUrl;

  if (request.auth || pathname === "/admin/login") {
    return NextResponse.next();
  }

  const loginUrl = new URL("/admin/login", request.nextUrl);
  if (pathname !== "/admin") {
    loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
  }
  return NextResponse.redirect(loginUrl);
});

export const config = {
  matcher: ["/admin/:path*"],
};
