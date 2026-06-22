import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../src/lib/api";
import { ACCESS_COOKIE, jsonFromUpstream } from "../auth/_shared";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const upstream = await apiFetch(`/notifications${request.nextUrl.search}`, {
    method: "GET",
    headers: { authorization: `Bearer ${accessToken}` }
  });
  return jsonFromUpstream(upstream);
}
