import type { NextRequest } from "next/server";
import { proxyJsonPost } from "../_shared";

export function POST(request: NextRequest) {
  return proxyJsonPost(request, "/auth/verify-email");
}
