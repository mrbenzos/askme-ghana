import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const db = await readDb();

    const record = {
      id: `msg_${Date.now()}`,
      name: String(data.name || "").trim(),
      contact: String(data.contact || "").trim(),
      message: String(data.message || "").trim(),
      status: "unread" as const,
      createdAt: new Date().toISOString(),
    };

    db.messages.unshift(record);
    await writeDb(db);

    return NextResponse.json({ success: true, message: record }, { status: 200 });
  } catch (error) {
    console.error("Error saving contact message:", error);
    return NextResponse.json(
      { success: false, message: "Failed to send message." },
      { status: 500 }
    );
  }
}
