import { NextResponse } from "next/server";
import { getCurrentUserSession } from "@/lib/auth";
import { readDb } from "@/lib/store";

export async function GET() {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json({ authenticated: false, user: null });
  }
  const db = await readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const today = new Date().toISOString().slice(0, 10);
  const usedToday = user.dailyAiUsage?.date === today ? user.dailyAiUsage.count : 0;
  const dailyLimit =
    user.role === "admin"
      ? null
      : user.plan === "paid"
      ? db.settings.paidDailyAiLimit ?? 10
      : db.settings.freeDailyAiLimit ?? 2;

  const referralCount = db.users.filter(
    (u) => u.referredBy && u.referredBy === user.referralCode
  ).length;

  return NextResponse.json({
    authenticated: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      plan: user.plan || "free",
      usedToday,
      dailyLimit,
      remainingToday: dailyLimit === null ? null : Math.max(0, dailyLimit - usedToday),
      referralCode: user.referralCode,
      referredBy: user.referredBy || "",
      referralCount,
      faculty: user.faculty,
      program: user.program,
      level: user.level,
      gender: user.gender,
    },
  });
}
