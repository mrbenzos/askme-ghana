import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";
import { dispatchBookingSms } from "@/lib/sms";
import { getCurrentUserSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const session = await getCurrentUserSession();
    if (!session) {
      return NextResponse.json(
        { success: false, message: "Please log in to book a tutor." },
        { status: 401 }
      );
    }

    const data = await request.json();
    const db = await readDb();

    if (!db.settings.bookingsOpen) {
      return NextResponse.json(
        { success: false, message: "Bookings are temporarily paused by admin." },
        { status: 403 }
      );
    }

    const record = {
      id: `bk_${Date.now()}`,
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").trim(),
      course: String(data.course || "").trim(),
      preferredTutor: String(data.preferredTutor || "").trim() || undefined,
      details: String(data.details || "").trim(),
      location: String(data.location || "UMaT Main Library").trim(),
      status: "pending" as const,
      smsLog: [] as ReturnType<typeof dispatchBookingSms> extends Promise<infer T> ? T : never,
      createdAt: new Date().toISOString(),
    };

    const smsLog = await dispatchBookingSms(record, db.tutors, db.settings);
    record.smsLog = smsLog;

    db.bookings.unshift(record);
    await writeDb(db);

    return NextResponse.json({ success: true, booking: record, smsLog }, { status: 200 });
  } catch (error) {
    console.error("Error processing booking:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process request." },
      { status: 500 }
    );
  }
}
