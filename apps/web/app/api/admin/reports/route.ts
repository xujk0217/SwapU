import type { NextRequest } from "next/server";
import { adminGet } from "../_shared";

export function GET(request: NextRequest) {
  return adminGet(request, `/admin/reports${request.nextUrl.search}`);
}
