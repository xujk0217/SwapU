import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../../src/lib/api";
import { REFRESH_COOKIE, clearAuthCookies } from "../_shared";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;

  let response: NextResponse<unknown> = NextResponse.json({ ok: true });
  if (refreshToken) {
    const upstream = await apiFetch("/auth/logout", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ refreshToken })
    });
    const payload = upstream.status === 204 ? null : ((await upstream.json().catch(() => null)) as unknown);
    response = NextResponse.json(payload, { status: upstream.status });
  }

  clearAuthCookies(response);
  return response;
}
