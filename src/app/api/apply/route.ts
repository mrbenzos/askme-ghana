import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const db = await readDb();

    if (!db.settings.applicationsOpen) {
      return NextResponse.json(
        { success: false, message: "Tutor applications are currently paused by admin." },
        { status: 403 }
      );
    }

    const rawPhoto = typeof data.photo === "string" && data.photo.startsWith("data:image/")
      ? data.photo
      : undefined;

    const record = {
      id: `app_${Date.now()}`,
      name: String(data.name || "").trim(),
      phone: String(data.phone || "").trim(),
      expertise: String(data.expertise || "").trim(),
      grade: String(data.grade || "A").trim(),
      hours: String(data.hours || "5").trim(),
      rate: String(data.rate || "30").trim(),
      photo: rawPhoto,
      status: "pending" as const,
      createdAt: new Date().toISOString(),
    };

    db.applications.unshift(record);
    await writeDb(db);

    return NextResponse.json({ success: true, application: record }, { status: 200 });
  } catch (error) {
    console.error("Error processing application:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process request." },
      { status: 500 }
    );
  }
}
