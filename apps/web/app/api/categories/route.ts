import { apiFetch } from "../../../src/lib/api";
import { jsonFromUpstream } from "../auth/_shared";

export async function GET() {
  const upstream = await apiFetch("/categories", { method: "GET" });
  return jsonFromUpstream(upstream);
}
