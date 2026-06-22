import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../src/lib/api";
import { ACCESS_COOKIE, jsonFromUpstream } from "../auth/_shared";

export function adminAccessToken(request: NextRequest) {
  return request.cookies.get(ACCESS_COOKIE)?.value;
}

export function unauthorized() {
  return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
}

export async function adminGet(request: NextRequest, path: string) {
  const accessToken = adminAccessToken(request);
  if (!accessToken) return unauthorized();
  const upstream = await apiFetch(path, { method: "GET", headers: { authorization: `Bearer ${accessToken}` } });
  return jsonFromUpstream(upstream);
}

export async function adminJsonAction(request: NextRequest, path: string, method: "PATCH" | "POST") {
  const accessToken = adminAccessToken(request);
  if (!accessToken) return unauthorized();
  const body = await request.text();
  const upstream = await apiFetch(path, {
    method,
    headers: { authorization: `Bearer ${accessToken}`, "content-type": request.headers.get("content-type") ?? "application/json" },
    body
  });
  return jsonFromUpstream(upstream);
}
