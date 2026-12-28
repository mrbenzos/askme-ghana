import fs from "fs";
import path from "path";

import type { QuizSecurityReport } from "./quiz-sanitizer";

export interface SmsDispatchResult {
  role: "admin" | "tutor" | "client";
  recipient: string;
  ok: boolean;
  status: string;
}

export interface BookingRecord {
  id: string;
  name: string;
  phone: string;
  course: string;
  preferredTutor?: string;
  assignedTutor?: string;
  details: string;
  location: string;
  status: "pending" | "matched" | "completed" | "cancelled";
  smsLog?: SmsDispatchResult[];
  createdAt: string;
}

export interface ApplicationRecord {
  id: string;
  name: string;
  phone: string;
  expertise: string;
  grade: string;
  hours: string;
  rate: string;
  photo?: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface TutorRecord {
  id: string;
  name: string;
  phone?: string;
  course: string;
  category: string;
  price: string;
  rating: string;
  bio: string;
  highlights: string[];
  availability: string;
  image: string;
  active: boolean;
}

export interface ContactRecord {
  id: string;
  name: string;
  contact: string;
  message: string;
  status: "unread" | "resolved";
  createdAt: string;
}

export interface CampaignSpotlight {
  enabled: boolean;
  badge: string;
  title: string;
  message: string;
  flyerImage: string;
  videoUrl: string;
  ctaLabel: string;
  ctaUrl: string;
}

export interface PlatformSettings {
  aiClassroomEnabled: boolean;
  bookingsOpen: boolean;
  applicationsOpen: boolean;
  announcementBanner: string;
  adminPhone: string;
  smsSenderId: string;
  vynfyApiKey?: string;
  freeDailyAiLimit: number;
  paidDailyAiLimit: number;
  campaignSpotlight?: CampaignSpotlight;
}

export interface UploadedQuizRecord {
  id: string;
  title: string;
  subject: string;
  subtitle: string;
  htmlContent: string;
  securityReport: QuizSecurityReport;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  /** Role is strictly assigned server-side (defaults to "student" on signup). */
  role: "student" | "admin";
  plan: "free" | "paid";
  dailyAiUsage?: {
    date: string;
    count: number;
  };
  faculty: string;
  program: string;
  level: string;
  gender: string;
  referralCode: string;
  referredBy?: string;
  createdAt: string;
}

export function generateReferralCode(name: string, existing?: Set<string>): string {
  const clean = (name || "USER")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 4)
    .padEnd(3, "X");
  for (let i = 0; i < 20; i++) {
    const suffix = Math.floor(10 + Math.random() * 90);
    const code = `ASK-${clean}${suffix}`;
    if (!existing || !existing.has(code)) {
      existing?.add(code);
      return code;
    }
  }
  return `ASK-${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

export interface SharedLessonRecord {
  id: string;
  title: string;
  course: string;
  description: string;
  classroomUrl: string;
  active: boolean;
  createdAt: string;
}

export interface AskmeDb {
  bookings: BookingRecord[];
  applications: ApplicationRecord[];
  tutors: TutorRecord[];
  messages: ContactRecord[];
  quizzes: UploadedQuizRecord[];
  users: UserRecord[];
  sharedLessons: SharedLessonRecord[];
  settings: PlatformSettings;
}

const DB_PATH = path.join(process.cwd(), "data", "askme-db.json");

const DEFAULT_DB: AskmeDb = {
  bookings: [],
  applications: [],
  tutors: [
    {
      id: "tutor-michael",
      name: "Michael Adabah Junior",
      phone: "233538973984",
      course: "Cloud Security & Architecture",
      category: "Cloud & Cyber",
      price: "GH₵30",
      rating: "5.0",
      bio: "Proven expertise in configuring robust network boundaries, managing cloud-native security controls, and automating infrastructure deployment. Dedicated to turning complex security controls and threat models into clear exam-ready concepts.",
      highlights: ["Threat Modeling & Zero Trust", "Cloud Network Boundaries", "Cybersecurity Fundamentals"],
      availability: "Mon–Fri Afternoons & Weekends (UMaT Campus / Online)",
      image: "/images/abban.jpg",
      active: true,
    },
    {
      id: "tutor-jonathan",
      name: "Jonathan Yeboah",
      phone: "233538973984",
      course: "Database Systems",
      category: "Databases",
      price: "GH₵30",
      rating: "5.0",
      bio: "A structured data enthusiast specializing in the design, implementation, and optimization of relational database management systems. Helps students bridge the gap between ER diagrams, normalization, SQL queries, and real-world apps.",
      highlights: ["ER Modeling & Normalization", "Complex SQL & Joins", "Transactions & Indexing"],
      availability: "Tue–Sat Evenings (Library / Study Rooms / Online)",
      image: "/images/joeboy.jpg",
      active: true,
    },
    {
      id: "tutor-fredrick",
      name: "Fredrick Ohemeng Cudjoe",
      phone: "233538973984",
      course: "Calculus",
      category: "Eng. Math",
      price: "GH₵30",
      rating: "5.0",
      bio: "Offering simplified methods for complex problem-solving, calculus derivations, and engineering mathematics topics tailored directly to UMaT class syllabi and past midsem questions.",
      highlights: ["Limits & Continuity", "Derivatives & Applications", "Integration & Infinite Series"],
      availability: "Mon, Wed, Fri & Weekends (UMaT Main Campus)",
      image: "/images/cac.jpg",
      active: true,
    },
    {
      id: "tutor-jeff",
      name: "Jeff Gyamfi Boakye",
      phone: "233209712907",
      course: "Web Programming",
      category: "Software Dev",
      price: "GH₵30",
      rating: "5.0",
      bio: "Software developer and ASKME founder specializing in clean, modern, production-ready web platforms, frontend architectures, responsive design, and database-driven systems.",
      highlights: ["HTML, CSS & Modern JS", "React & Next.js Full-Stack", "Database-Backed Web Apps"],
      availability: "Flexible Campus & Virtual Slots",
      image: "/images/jeff.jpg",
      active: true,
    },
    {
      id: "tutor-kendra",
      name: "Kendra Akua Okata",
      phone: "233538973984",
      course: "French & Language",
      category: "Languages",
      price: "GH₵30",
      rating: "5.0",
      bio: "Interactive peer practice focusing on conversational vocabulary, grammar fundamentals (être/avoir, regular -er verbs, negation), and oral presentation prep for elective options.",
      highlights: ["Basic French 1 Grammar", "Oral Presentation Prep", "Vocabulary & Conjugation"],
      availability: "Tue, Thu & Saturday Mornings",
      image: "/images/kendra-300x300.jpeg",
      active: true,
    },
    {
      id: "tutor-frederick-nartey",
      name: "Frederick Asare Nartey",
      phone: "233538973984",
      course: "Data Communication & Networks",
      category: "Networking",
      price: "GH₵30",
      rating: "5.0",
      bio: "Providing guided review sessions on OSI/TCP-IP layers, access control lists, network mapping techniques, PAN/LAN/MAN/WAN architectures, and fundamental information security practices.",
      highlights: ["OSI & TCP/IP Models", "Subnetting & Routing", "Network Standards & ACLs"],
      availability: "Mon–Fri Evenings (UMaT / Google Meet)",
      image: "/images/nerd.jpg",
      active: true,
    },
  ],
  messages: [],
  quizzes: [],
  users: [],
  sharedLessons: [],
  settings: {
    aiClassroomEnabled: true,
    bookingsOpen: true,
    applicationsOpen: true,
    announcementBanner: "",
    adminPhone: "233538973984",
    smsSenderId: "BENZOSTECH",
    vynfyApiKey: "",
    freeDailyAiLimit: 2,
    paidDailyAiLimit: 10,
  },
};

const SUPABASE_STATE_ID = "primary";

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || "").trim().replace(/\/$/, "");
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const headers: Record<string, string> = {
    apikey: key,
  };
  // Legacy service_role keys are JWTs (eyJ...); new sb_secret_ keys must NOT be sent as Bearer JWTs.
  if (key && !key.startsWith("sb_")) {
    headers.Authorization = `Bearer ${key}`;
  }
  return { url, key, enabled: Boolean(url && key), headers };
}

function normalizeDb(parsed: Partial<AskmeDb>): AskmeDb {
  return {
    bookings: parsed.bookings ?? [],
    applications: parsed.applications ?? [],
    tutors: parsed.tutors ?? structuredClone(DEFAULT_DB.tutors),
    messages: parsed.messages ?? [],
    quizzes: parsed.quizzes ?? [],
    users: (parsed.users ?? []).map((u) => {
      const fallbackCode = `ASK-${(u.name || "USR")
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 4)
        .padEnd(3, "X")}${String(u.id || "").slice(-2).toUpperCase()}`;
      return {
        ...u,
        role: u.role === "admin" ? ("admin" as const) : ("student" as const),
        plan: u.plan === "paid" ? ("paid" as const) : ("free" as const),
        referralCode: u.referralCode || fallbackCode,
      };
    }),
    sharedLessons: parsed.sharedLessons ?? [],
    settings: { ...DEFAULT_DB.settings, ...(parsed.settings ?? {}) },
  };
}

export async function readDb(): Promise<AskmeDb> {
  const sb = getSupabaseConfig();
  if (sb.enabled) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/askme_state?id=eq.${SUPABASE_STATE_ID}&select=data`,
        {
          headers: sb.headers,
          cache: "no-store",
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as { data?: Partial<AskmeDb> }[];
        if (rows[0]?.data) {
          return normalizeDb(rows[0].data);
        }
        const initial = structuredClone(DEFAULT_DB);
        await writeDb(initial);
        return initial;
      } else {
        const body = await res.text().catch(() => "");
        console.error(`Supabase readDb failed (${res.status}):`, body);
      }
    } catch (err) {
      console.error("Supabase readDb exception:", err);
    }
    return structuredClone(DEFAULT_DB);
  }

  try {
    if (!fs.existsSync(DB_PATH)) {
      fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
      fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf8");
      return structuredClone(DEFAULT_DB);
    }
    const raw = fs.readFileSync(DB_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<AskmeDb>;
    return normalizeDb(parsed);
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

export async function writeDb(db: AskmeDb): Promise<void> {
  const sb = getSupabaseConfig();
  if (sb.enabled) {
    const res = await fetch(`${sb.url}/rest/v1/askme_state`, {
      method: "POST",
      headers: {
        ...sb.headers,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
      },
      body: JSON.stringify({
        id: SUPABASE_STATE_ID,
        data: db,
        updated_at: new Date().toISOString(),
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`Supabase writeDb failed (${res.status}):`, body);
      throw new Error(`Supabase writeDb failed (${res.status}): ${body}`);
    }
    return;
  }

  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), "utf8");
}
