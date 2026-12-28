import { NextResponse } from "next/server";
import { generateReferralCode, readDb, writeDb } from "@/lib/store";
import { ADMIN_COOKIE_NAME, hashPassword, signUserSession, USER_COOKIE_NAME } from "@/lib/auth";
import { normalizeGhanaPhone } from "@/lib/sms";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phoneRaw = String(body.phone || "").trim();
    const password = String(body.password || "");
    const faculty = String(body.faculty || "").trim();
    const program = String(body.program || "").trim();
    const level = String(body.level || "").trim();
    const gender = String(body.gender || "").trim();
    const referredByRaw = String(body.referredBy || "")
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, "")
      .slice(0, 32);

    if (!name || !email || !phoneRaw || !password || !faculty || !program || !level || !gender) {
      return NextResponse.json(
        { error: "Please fill in all required fields." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const phone = normalizeGhanaPhone(phoneRaw);
    if (phone.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid Ghana phone/WhatsApp number." },
        { status: 400 }
      );
    }

    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      );
    }

    // Security: Role is ALWAYS assigned server-side; client-supplied role is ignored.
    const assignedRole = "student" as const;
    const existingCodes = new Set(db.users.map((u) => u.referralCode));
    const referralCode = generateReferralCode(name, existingCodes);
    const referredBy =
      referredByRaw && referredByRaw !== referralCode ? referredByRaw : undefined;

    const user = {
      id: `usr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      role: assignedRole,
      plan: "free" as const,
      dailyAiUsage: { date: new Date().toISOString().slice(0, 10), count: 0 },
      faculty,
      program,
      level,
      gender,
      referralCode,
      ...(referredBy ? { referredBy } : {}),
      createdAt: new Date().toISOString(),
    };

    db.users.unshift(user);
    await writeDb(db);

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
    res.cookies.delete(ADMIN_COOKIE_NAME);
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    console.error("Signup error:", err);
    if (msg.includes("EROFS") || msg.includes("read-only")) {
      return NextResponse.json(
        { error: "Database is not configured on the server yet (missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)." },
        { status: 500 }
      );
    }
    if (msg.includes("Supabase writeDb failed")) {
      const code = msg.match(/\((\d{3})\)/)?.[1] || "DB";
      return NextResponse.json(
        { error: `Could not save account to database (Supabase HTTP ${code}). Check your table & key.` },
        { status: 500 }
      );
    }
    return NextResponse.json({ error: "Could not create account." }, { status: 500 });
  }
}
