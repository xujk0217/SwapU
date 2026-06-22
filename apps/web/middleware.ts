import { NextResponse, type NextRequest } from "next/server";

const ACCESS_COOKIE = "swapu_access_token";

export function middleware(request: NextRequest) {
  if (request.cookies.has(ACCESS_COOKIE)) {
    return NextResponse.next();
  }

  const signInUrl = new URL("/auth/sign-in", request.url);
  return NextResponse.redirect(signInUrl);
}

export const config = {
  matcher: ["/app/:path*", "/admin/:path*"]
};
