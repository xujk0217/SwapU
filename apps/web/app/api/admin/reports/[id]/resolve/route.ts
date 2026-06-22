import type { NextRequest } from "next/server";
import { adminJsonAction } from "../../../_shared";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  return adminJsonAction(request, `/admin/reports/${id}/resolve`, "PATCH");
}
