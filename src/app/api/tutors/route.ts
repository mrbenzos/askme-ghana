import { NextResponse } from "next/server";
import { readDb } from "@/lib/store";

export async function GET() {
  const db = await readDb();
  return NextResponse.json({
    tutors: db.tutors.filter((t) => t.active),
    sharedLessons: (db.sharedLessons || []).filter((l) => l.active),
    settings: {
      aiClassroomEnabled: db.settings.aiClassroomEnabled,
      bookingsOpen: db.settings.bookingsOpen,
      applicationsOpen: db.settings.applicationsOpen,
      announcementBanner: db.settings.announcementBanner,
      campaignSpotlight: db.settings.campaignSpotlight,
    },
  });
}
