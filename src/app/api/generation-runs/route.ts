import { proxyWithQuota } from "@/lib/ai-quota";

export const maxDuration = 60;

export async function GET(request: Request) {
  return proxyWithQuota(request, "/api/generation-runs");
}

export async function POST(request: Request) {
  return proxyWithQuota(request, "/api/generation-runs");
}
