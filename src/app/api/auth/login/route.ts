import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";
import { ADMIN_COOKIE_NAME, signUserSession, USER_COOKIE_NAME, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required." }, { status: 400 });
    }

    const db = await readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const token = signUserSession({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const res = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        faculty: user.faculty,
        program: user.program,
        level: user.level,
        gender: user.gender,
      },
    });
    res.cookies.set(USER_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && request.url.startsWith("https://"),
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    // Ensure a student login never inherits a prior admin cookie
    if (user.role !== "admin") {
      res.cookies.delete(ADMIN_COOKIE_NAME);
    }
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Could not log in." }, { status: 500 });
  }
}
