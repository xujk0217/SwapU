import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../src/lib/api";
import { ACCESS_COOKIE, jsonFromUpstream } from "../auth/_shared";

export async function GET(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const upstream = await apiFetch("/chats", {
    method: "GET",
    headers: { authorization: `Bearer ${accessToken}` }
  });

  return jsonFromUpstream(upstream);
}

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const upstream = await apiFetch("/chats", {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": request.headers.get("content-type") ?? "application/json"
    },
    body: await request.text()
  });

  return jsonFromUpstream(upstream);
}
