import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";
import { readDb, writeDb } from "@/lib/store";

const OPENMAIC_URL = (
  process.env.OPENMAIC_INTERNAL_URL ||
  process.env.OPENMAIC_URL ||
  "http://127.0.0.1:3001"
)
  .trim()
  .replace(/\/+$/, "");

async function checkAndConsumeAiQuota(): Promise<
  { allowed: true } | { allowed: false; status: number; message: string }
> {
  const session = await getCurrentUserSession();
  if (!session) {
    return {
      allowed: false,
      status: 401,
      message: "Please log in to your ASKME account to generate AI lessons.",
    };
  }

  const db = await readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return { allowed: false, status: 401, message: "Account not found. Please log in again." };
  }

  if (user.role === "admin") {
    return { allowed: true };
  }

  const today = new Date().toISOString().slice(0, 10);
  const currentCount = user.dailyAiUsage?.date === today ? user.dailyAiUsage.count : 0;
  const limit =
    user.plan === "paid"
      ? db.settings.paidDailyAiLimit ?? 10
      : db.settings.freeDailyAiLimit ?? 2;

  if (currentCount >= limit) {
    return {
      allowed: false,
      status: 429,
      message: `Daily AI lesson limit reached (${currentCount}/${limit} used today on your ${
        user.plan === "paid" ? "Paid" : "Free"
      } plan). Upgrade or try again tomorrow!`,
    };
  }

  user.dailyAiUsage = { date: today, count: currentCount + 1 };
  await writeDb(db);
  return { allowed: true };
}

export async function proxyWithQuota(request: Request, upstreamPath: string) {
  if (request.method === "POST") {
    const quota = await checkAndConsumeAiQuota();
    if (!quota.allowed) {
      return NextResponse.json({ error: quota.message, message: quota.message }, { status: quota.status });
    }
  }

  const url = new URL(request.url);
  const targetUrl = `${OPENMAIC_URL}${upstreamPath}${url.search}`;
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("accept-encoding");

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: "manual",
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    init.body = await request.arrayBuffer();
  }

  const upstream = await fetch(targetUrl, init);
  const resHeaders = new Headers(upstream.headers);
  resHeaders.delete("content-encoding");
  resHeaders.delete("content-length");
  resHeaders.delete("transfer-encoding");
  return new NextResponse(upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers: resHeaders,
  });
}
