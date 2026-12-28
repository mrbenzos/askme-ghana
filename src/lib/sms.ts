import type { BookingRecord, PlatformSettings, SmsDispatchResult, TutorRecord } from "./store";

const VYNFY_ENDPOINT = "https://sms.vynfy.com/api/v1/send";

export function normalizeGhanaPhone(raw: string): string {
  const digits = String(raw || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("233") && digits.length >= 12) return digits;
  if (digits.startsWith("0") && digits.length >= 10) return `233${digits.slice(1)}`;
  if (digits.length === 9) return `233${digits}`;
  return digits;
}

async function sendSingleSms(
  apiKey: string,
  senderId: string,
  role: "admin" | "tutor" | "client",
  rawPhone: string,
  message: string,
  bookingId: string
): Promise<SmsDispatchResult> {
  const recipient = normalizeGhanaPhone(rawPhone);
  if (!recipient) {
    return { role, recipient: rawPhone || "N/A", ok: false, status: "Missing phone number" };
  }

  if (!apiKey) {
    console.warn(`[SMS:${role}] VYNFY_API_KEY not configured. Would send to ${recipient}: ${message}`);
    return {
      role,
      recipient,
      ok: false,
      status: "Pending API Key (set VYNFY_API_KEY in .env.local or Admin SMS settings)",
    };
  }

  try {
    const res = await fetch(VYNFY_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": apiKey,
      },
      body: JSON.stringify({
        sender: senderId.slice(0, 11),
        recipients: [recipient],
        message: message.slice(0, 650),
        metadata: {
          source: "askme-platform",
          booking_id: bookingId,
          role,
        },
      }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        role,
        recipient,
        ok: false,
        status: data?.message || data?.error || `HTTP ${res.status}`,
      };
    }
    return {
      role,
      recipient,
      ok: true,
      status: data?.message || "Sent via Vynfy",
    };
  } catch (err) {
    return {
      role,
      recipient,
      ok: false,
      status: err instanceof Error ? err.message : "Network error",
    };
  }
}

export async function dispatchBookingSms(
  booking: BookingRecord,
  tutors: TutorRecord[],
  settings: PlatformSettings
): Promise<SmsDispatchResult[]> {
  const apiKey = (settings.vynfyApiKey || process.env.VYNFY_API_KEY || "").trim();
  const senderId = (settings.smsSenderId || process.env.VYNFY_SENDER_ID || "BENZOSTECH").trim();
  const adminPhone = (settings.adminPhone || process.env.ASKME_ADMIN_PHONE || "233538973984").trim();

  // Match preferred tutor or course tutor
  const matchedTutor = tutors.find(
    (t) =>
      t.active &&
      ((booking.preferredTutor &&
        t.name.toLowerCase().includes(booking.preferredTutor.toLowerCase())) ||
        t.course.toLowerCase().includes(booking.course.toLowerCase()))
  );
  const tutorPhone = matchedTutor?.phone || adminPhone;
  const tutorName = matchedTutor?.name || booking.preferredTutor || "Assigned UMaT Tutor";

  const adminMsg = `ASKME New Booking: ${booking.name} (${booking.phone}) booked ${booking.course} at ${booking.location}. Preferred Tutor: ${tutorName}.`;
  const tutorMsg = `ASKME Session Alert: Hi ${tutorName}, student ${booking.name} (${booking.phone}) booked ${booking.course} at ${booking.location}. Topic: ${booking.details}`;
  const clientMsg = `Hi ${booking.name}, your ASKME tutoring booking for ${booking.course} (${booking.location}) is confirmed! Our team & tutor will contact you soon. Support: +233538973984`;

  return Promise.all([
    sendSingleSms(apiKey, senderId, "admin", adminPhone, adminMsg, booking.id),
    sendSingleSms(apiKey, senderId, "tutor", tutorPhone, tutorMsg, booking.id),
    sendSingleSms(apiKey, senderId, "client", booking.phone, clientMsg, booking.id),
  ]);
}
