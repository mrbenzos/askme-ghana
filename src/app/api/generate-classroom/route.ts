import { proxyWithQuota } from "@/lib/ai-quota";

export async function POST(request: Request) {
  return proxyWithQuota(request, "/api/generate-classroom");
}
