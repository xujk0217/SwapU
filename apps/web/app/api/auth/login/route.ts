import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../../src/lib/api";
import { ACCESS_COOKIE, REFRESH_COOKIE, authCookieOptions, readJson } from "../_shared";

type LoginPayload = {
  accessToken?: unknown;
  refreshToken?: unknown;
  user?: unknown;
};

export async function POST(request: NextRequest) {
  const upstream = await apiFetch("/auth/login", {
    method: "POST",
    headers: {
      "content-type": request.headers.get("content-type") ?? "application/json"
    },
    body: await request.text()
  });

  const payload = (await readJson(upstream)) as LoginPayload | null;
  if (!upstream.ok) {
    return NextResponse.json(payload, { status: upstream.status });
  }

  if (typeof payload?.accessToken !== "string" || typeof payload.refreshToken !== "string") {
    return NextResponse.json({ message: "Invalid auth response" }, { status: 502 });
  }

  const response = NextResponse.json(payload.user ?? null, { status: upstream.status });
  response.cookies.set(ACCESS_COOKIE, payload.accessToken, {
    ...authCookieOptions,
    maxAge: 60 * 15
  });
  response.cookies.set(REFRESH_COOKIE, payload.refreshToken, {
    ...authCookieOptions,
    maxAge: 60 * 60 * 24 * 30
  });

  return response;
}
