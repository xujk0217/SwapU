import type { NextRequest } from "next/server";
import { apiFetch } from "../../../../../src/lib/api";
import { jsonFromUpstream } from "../../../auth/_shared";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  const upstream = await apiFetch(`/users/${id}/reviews`, { method: "GET" });
  return jsonFromUpstream(upstream);
}
