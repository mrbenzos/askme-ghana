import { proxyWithQuota } from "@/lib/ai-quota";

export async function GET(request: Request) {
  return proxyWithQuota(request, "/api/generation-runs");
}

export async function POST(request: Request) {
  return proxyWithQuota(request, "/api/generation-runs");
}
