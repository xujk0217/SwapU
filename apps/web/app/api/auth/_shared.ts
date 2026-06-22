import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../src/lib/api";

export const ACCESS_COOKIE = "swapu_access_token";
export const REFRESH_COOKIE = "swapu_refresh_token";

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/"
};

export async function proxyJsonPost(request: NextRequest, path: string) {
  const body = await request.text();
  const upstream = await apiFetch(path, {
    method: "POST",
    headers: {
      "content-type": request.headers.get("content-type") ?? "application/json"
    },
    body
  });

  return jsonFromUpstream(upstream);
}

export async function jsonFromUpstream(upstream: Response) {
  const payload = await readJson(upstream);
  return NextResponse.json(payload, { status: upstream.status });
}

export async function readJson(upstream: Response): Promise<unknown> {
  if (upstream.status === 204) {
    return null;
  }

  const text = await upstream.text();
  if (text.length === 0) {
    return null;
  }

  return JSON.parse(text) as unknown;
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", { ...authCookieOptions, maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, "", { ...authCookieOptions, maxAge: 0 });
}
