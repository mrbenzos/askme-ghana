import { NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, USER_COOKIE_NAME } from "@/lib/auth";

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.delete(USER_COOKIE_NAME);
  res.cookies.delete(ADMIN_COOKIE_NAME);
  return res;
}
