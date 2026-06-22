import { NextResponse, type NextRequest } from "next/server";
import { apiFetch } from "../../../../src/lib/api";
import { ACCESS_COOKIE, jsonFromUpstream } from "../../auth/_shared";

export async function POST(request: NextRequest) {
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  if (!accessToken) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const purpose = request.nextUrl.searchParams.get("purpose") ?? "products";
  const upstream = await apiFetch(`/upload/image?purpose=${encodeURIComponent(purpose)}`, {
    method: "POST",
    headers: { authorization: `Bearer ${accessToken}` },
    body: await request.formData()
  });

  return jsonFromUpstream(upstream);
}
