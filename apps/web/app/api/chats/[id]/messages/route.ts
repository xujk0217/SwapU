import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../../../src/lib/api";
import { ACCESS_COOKIE, jsonFromUpstream } from "../../../auth/_shared";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const upstream = await apiFetch(`/chats/${id}/messages${request.nextUrl.search}`, {
    method: "GET",
    headers: { authorization: `Bearer ${accessToken}` }
  });

  return jsonFromUpstream(upstream);
}

export async function POST(request: NextRequest, { params }: RouteContext) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const upstream = await apiFetch(`/chats/${id}/messages`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${accessToken}`,
      "content-type": request.headers.get("content-type") ?? "application/json"
    },
    body: await request.text()
  });

  return jsonFromUpstream(upstream);
}
