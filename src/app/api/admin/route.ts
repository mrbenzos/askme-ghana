import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import crypto from "crypto";
import { readDb, writeDb } from "@/lib/store";
import { sanitizeQuizHtml, sanitizeTextField } from "@/lib/quiz-sanitizer";
import { ADMIN_COOKIE_NAME, USER_COOKIE_NAME, verifyUserSession } from "@/lib/auth";

const COOKIE_NAME = ADMIN_COOKIE_NAME;
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

const DEFAULT_ADMIN_EMAIL = "adminjeff@askme.com";
const DEFAULT_PASSWORD_HASH =
  "3faac53be2550d164b6c681aae79a2bf:4a89cfcfc6cd0d9f02c94b3f6f564355663f89fb4d46ff6c970e6254bb9690b5a60b34b5cd82f200efd57b345e19f7c863e20e7192f02d03e04e76b1a3658f73";

const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function getSessionSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET ||
    "cd7ab2fd43a09e9613f720d1e5797b2b1eec7ee436c7bc55145e2d7a8c897106"
  );
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function signSessionToken(email: string): string {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ email, exp }), "utf8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!parsed?.email || typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    return { email: String(parsed.email) };
  } catch {
    return null;
  }
}

async function getAuthorizedAdmin(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const userToken = cookieStore.get(USER_COOKIE_NAME)?.value;
  const userSession = verifyUserSession(userToken);
  if (userSession && userSession.role === "student") {
    return null;
  }
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function GET() {
  const admin = await getAuthorizedAdmin();
  if (!admin) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  const db = await readDb();
  const safeDb = {
    ...db,
    users: (db.users || []).map(({ passwordHash: _omit, ...rest }) => rest),
  };
  return NextResponse.json({ authenticated: true, adminEmail: admin.email, db: safeDb });
}

export async function POST(request: Request) {
  const body = await request.json();

  if (body.action === "login") {
    const clientIp =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    const now = Date.now();
    const tracker = loginAttempts.get(clientIp);
    if (tracker && now < tracker.resetAt && tracker.count >= 10) {
      return NextResponse.json(
        { success: false, message: "Too many login attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const expectedEmail = (process.env.ADMIN_EMAIL || DEFAULT_ADMIN_EMAIL)
      .trim()
      .toLowerCase();
    const submittedEmail = String(body.email || "").trim().toLowerCase();
    const submittedPassword = String(body.password || "");
    const storedHash = process.env.ADMIN_PASSWORD_HASH || DEFAULT_PASSWORD_HASH;

    const emailMatches = submittedEmail === expectedEmail;
    const passwordMatches = verifyPassword(submittedPassword, storedHash);

    if (!emailMatches || !passwordMatches) {
      const nextCount =
        tracker && now < tracker.resetAt ? tracker.count + 1 : 1;
      loginAttempts.set(clientIp, { count: nextCount, resetAt: now + 60_000 });
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    loginAttempts.delete(clientIp);
    const res = NextResponse.json({ success: true, adminEmail: expectedEmail });
    res.cookies.set(COOKIE_NAME, signSessionToken(expectedEmail), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production" && request.url.startsWith("https://"),
      path: "/",
      maxAge: Math.floor(SESSION_TTL_MS / 1000),
    });
    res.cookies.delete(USER_COOKIE_NAME);
    return res;
  }

  if (body.action === "logout") {
    const res = NextResponse.json({ success: true });
    res.cookies.delete(COOKIE_NAME);
    return res;
  }

  return NextResponse.json({ success: false, message: "Unknown action" }, { status: 400 });
}

export async function PATCH(request: Request) {
  if (!(await getAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const db = await readDb();

  if (body.type === "booking") {
    const item = db.bookings.find((b) => b.id === body.id);
    if (item) {
      if (body.status) item.status = body.status;
      if (body.assignedTutor !== undefined) item.assignedTutor = body.assignedTutor;
    }
  } else if (body.type === "application") {
    const item = db.applications.find((a) => a.id === body.id);
    if (item) {
      item.status = body.status;
      if (body.status === "approved") {
        const exists = db.tutors.some(
          (t) =>
            t.name.toLowerCase() === item.name.toLowerCase() &&
            t.course.toLowerCase() === item.expertise.toLowerCase()
        );
        if (!exists) {
          db.tutors.unshift({
            id: `tutor_${Date.now()}`,
            name: item.name,
            phone: item.phone,
            course: item.expertise,
            category: "Peer Mentor",
            price: `GH₵${item.rate || "30"}`,
            rating: "5.0",
            bio: `UMaT peer mentor specializing in ${item.expertise} (Achieved Grade ${item.grade}). Available ${item.hours} hrs/week.`,
            highlights: [item.expertise, `Grade ${item.grade} Mastery`, "1-on-1 & Group Review"],
            availability: `${item.hours} hrs/week · UMaT Campus / Online`,
            image: item.photo || "/images/jeff.jpg",
            active: true,
          });
        }
      }
    }
  } else if (body.type === "tutor_toggle") {
    const tutor = db.tutors.find((t) => t.id === body.id);
    if (tutor) tutor.active = Boolean(body.active);
  } else if (body.type === "tutor_update") {
    const tutor = db.tutors.find((t) => t.id === body.id);
    if (!tutor) {
      return NextResponse.json({ error: "Tutor not found" }, { status: 404 });
    }
    if (body.name !== undefined) tutor.name = String(body.name).trim();
    if (body.phone !== undefined) tutor.phone = String(body.phone).trim() || undefined;
    if (body.course !== undefined) tutor.course = String(body.course).trim();
    if (body.category !== undefined) tutor.category = String(body.category).trim();
    if (body.price !== undefined) tutor.price = String(body.price).trim();
    if (body.bio !== undefined) tutor.bio = String(body.bio).trim();
    if (body.availability !== undefined) tutor.availability = String(body.availability).trim();
    if (body.highlights !== undefined) {
      tutor.highlights = Array.isArray(body.highlights)
        ? body.highlights.map((s: unknown) => String(s).trim()).filter(Boolean)
        : String(body.highlights)
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
    }
    if (typeof body.image === "string" && body.image.trim()) {
      tutor.image = body.image.trim();
    }
    if (body.active !== undefined) tutor.active = Boolean(body.active);
  } else if (body.type === "tutor_add") {
    db.tutors.unshift({
      id: `tutor_${Date.now()}`,
      name: String(body.name || "").trim(),
      phone: String(body.phone || "").trim() || undefined,
      course: String(body.course || "").trim(),
      category: String(body.category || "Engineering").trim(),
      price: String(body.price || "GH₵30").trim(),
      rating: "5.0",
      bio: String(body.bio || "").trim(),
      highlights: String(body.highlights || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      availability: String(body.availability || "UMaT Campus / Online").trim(),
      image: String(body.image || "/images/jeff.jpg").trim(),
      active: true,
    });
  } else if (body.type === "quiz_add") {
    try {
      const title = sanitizeTextField(body.title, 100);
      const subject = sanitizeTextField(body.subject, 80) || "General";
      const subtitle = sanitizeTextField(body.subtitle, 160);
      if (!title) {
        return NextResponse.json({ error: "Quiz title is required." }, { status: 400 });
      }
      const { html, report } = sanitizeQuizHtml(String(body.htmlContent || ""));
      const now = new Date().toISOString();
      db.quizzes.unshift({
        id: `quiz_${Date.now()}`,
        title,
        subject,
        subtitle,
        htmlContent: html,
        securityReport: report,
        active: true,
        createdAt: now,
        updatedAt: now,
      });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid quiz HTML." },
        { status: 400 }
      );
    }
  } else if (body.type === "quiz_update") {
    const quiz = db.quizzes.find((q) => q.id === body.id);
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }
    try {
      if (body.title !== undefined) quiz.title = sanitizeTextField(body.title, 100) || quiz.title;
      if (body.subject !== undefined) quiz.subject = sanitizeTextField(body.subject, 80) || quiz.subject;
      if (body.subtitle !== undefined) quiz.subtitle = sanitizeTextField(body.subtitle, 160);
      if (body.active !== undefined) quiz.active = Boolean(body.active);
      if (body.htmlContent !== undefined && String(body.htmlContent).trim()) {
        const { html, report } = sanitizeQuizHtml(String(body.htmlContent));
        quiz.htmlContent = html;
        quiz.securityReport = report;
      }
      quiz.updatedAt = new Date().toISOString();
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Invalid quiz HTML." },
        { status: 400 }
      );
    }
  } else if (body.type === "quiz_toggle") {
    const quiz = db.quizzes.find((q) => q.id === body.id);
    if (quiz) {
      quiz.active = Boolean(body.active);
      quiz.updatedAt = new Date().toISOString();
    }
  } else if (body.type === "user_role") {
    const user = (db.users || []).find((u) => u.id === body.id);
    if (user && (body.role === "student" || body.role === "admin")) {
      user.role = body.role;
    }
  } else if (body.type === "user_plan") {
    const user = (db.users || []).find((u) => u.id === body.id);
    if (user && (body.plan === "free" || body.plan === "paid")) {
      user.plan = body.plan;
    }
  } else if (body.type === "user_reset_usage") {
    const user = (db.users || []).find((u) => u.id === body.id);
    if (user) {
      user.dailyAiUsage = { date: new Date().toISOString().slice(0, 10), count: 0 };
    }
  } else if (body.type === "lesson_add") {
    const title = sanitizeTextField(body.title, 120);
    const course = sanitizeTextField(body.course, 80) || "General";
    const description = sanitizeTextField(body.description, 220);
    const classroomUrl = String(body.classroomUrl || "").trim();
    if (!title || !classroomUrl) {
      return NextResponse.json({ error: "Title and Classroom URL are required." }, { status: 400 });
    }
    db.sharedLessons.unshift({
      id: `lesson_${Date.now()}`,
      title,
      course,
      description,
      classroomUrl,
      active: true,
      createdAt: new Date().toISOString(),
    });
  } else if (body.type === "lesson_toggle") {
    const lesson = (db.sharedLessons || []).find((l) => l.id === body.id);
    if (lesson) lesson.active = Boolean(body.active);
  } else if (body.type === "message") {
    const msg = db.messages.find((m) => m.id === body.id);
    if (msg && body.status) msg.status = body.status;
  } else if (body.type === "settings") {
    db.settings = { ...db.settings, ...body.settings };
  }

  await writeDb(db);
  const safeDb = {
    ...db,
    users: (db.users || []).map(({ passwordHash: _omit, ...rest }) => rest),
  };
  return NextResponse.json({ success: true, db: safeDb });
}

export async function DELETE(request: Request) {
  if (!(await getAuthorizedAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { type, id } = await request.json();
  const db = await readDb();

  if (type === "booking") db.bookings = db.bookings.filter((b) => b.id !== id);
  if (type === "application") db.applications = db.applications.filter((a) => a.id !== id);
  if (type === "tutor") db.tutors = db.tutors.filter((t) => t.id !== id);
  if (type === "quiz") db.quizzes = db.quizzes.filter((q) => q.id !== id);
  if (type === "user") db.users = (db.users || []).filter((u) => u.id !== id);
  if (type === "lesson") db.sharedLessons = (db.sharedLessons || []).filter((l) => l.id !== id);
  if (type === "message") db.messages = db.messages.filter((m) => m.id !== id);

  await writeDb(db);
  const safeDb = {
    ...db,
    users: (db.users || []).map(({ passwordHash: _omit, ...rest }) => rest),
  };
  return NextResponse.json({ success: true, db: safeDb });
}
