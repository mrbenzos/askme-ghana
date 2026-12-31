"use client";

import { useEffect, useState } from "react";
import type {
  AskmeDb,
  ApplicationRecord,
  BookingRecord,
  TutorRecord,
  UploadedQuizRecord,
  UserRecord,
} from "@/lib/store";
import { ACADEMIC_LEVELS, ALL_PROGRAMS, FACULTY_NAMES, GENDERS, QUIZ_COURSES } from "@/lib/umat-data";

type Tab = "overview" | "users" | "bookings" | "applications" | "tutors" | "quizzes" | "messages" | "campaign" | "settings";

interface PendingDelete {
  type: "booking" | "application" | "tutor" | "quiz" | "user" | "message";
  id: string;
  label: string;
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function compressTutorImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image"));
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [db, setDb] = useState<AskmeDb | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [weekOffset, setWeekOffset] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [savedToast, setSavedToast] = useState("");

  // Add tutor state
  const [showAddTutor, setShowAddTutor] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCourse, setNewCourse] = useState("");
  const [newCategory, setNewCategory] = useState("Engineering");
  const [newPrice, setNewPrice] = useState("GH₵30");
  const [newBio, setNewBio] = useState("");

  // Edit tutor modal state
  const [editingTutor, setEditingTutor] = useState<TutorRecord | null>(null);
  const [editHighlightsText, setEditHighlightsText] = useState("");

  // Quiz upload / edit state
  const [showAddQuiz, setShowAddQuiz] = useState(false);
  const [quizTitle, setQuizTitle] = useState("");
  const [quizSubject, setQuizSubject] = useState("Linear Algebra");
  const [quizSubtitle, setQuizSubtitle] = useState("");
  const [quizHtml, setQuizHtml] = useState("");
  const [quizFileName, setQuizFileName] = useState("");
  const [quizError, setQuizError] = useState("");
  const [editingQuiz, setEditingQuiz] = useState<UploadedQuizRecord | null>(null);

  // SMS & AI Limit Settings local inputs
  const [adminPhoneInput, setAdminPhoneInput] = useState("233538973984");
  const [senderIdInput, setSenderIdInput] = useState("BENZOSTECH");
  const [vynfyKeyInput, setVynfyKeyInput] = useState("");
  const [freeLimitInput, setFreeLimitInput] = useState("2");
  const [paidLimitInput, setPaidLimitInput] = useState("10");

  // Campaign Spotlight (Flyer & Video Toggle)
  const [campaignEnabled, setCampaignEnabled] = useState(false);
  const [campaignBadge, setCampaignBadge] = useState("Campus Spotlight");
  const [campaignTitle, setCampaignTitle] = useState("");
  const [campaignMessage, setCampaignMessage] = useState("");
  const [campaignFlyer, setCampaignFlyer] = useState("");
  const [campaignVideoUrl, setCampaignVideoUrl] = useState("");
  const [campaignCtaLabel, setCampaignCtaLabel] = useState("");
  const [campaignCtaUrl, setCampaignCtaUrl] = useState("");

  // Users DB filters
  const [userFacultyFilter, setUserFacultyFilter] = useState("All");
  const [userLevelFilter, setUserLevelFilter] = useState("All");
  const [userProgramFilter, setUserProgramFilter] = useState("All");
  const [userGenderFilter, setUserGenderFilter] = useState("All");

  const flashToast = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(""), 3000);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      if (res.status === 401) {
        setAuthenticated(false);
        setDb(null);
      } else if (res.ok) {
        const data = await res.json();
        setAuthenticated(true);
        setAdminEmail(data.adminEmail || "adminjeff@askme.com");
        setDb(data.db);
        if (data.db?.settings) {
          setAdminPhoneInput(data.db.settings.adminPhone || "233538973984");
          setSenderIdInput(data.db.settings.smsSenderId || "BENZOSTECH");
          setVynfyKeyInput(data.db.settings.vynfyApiKey || "");
          setFreeLimitInput(String(data.db.settings.freeDailyAiLimit ?? 2));
          setPaidLimitInput(String(data.db.settings.paidDailyAiLimit ?? 10));
          const sp = data.db.settings.campaignSpotlight;
          if (sp) {
            setCampaignEnabled(Boolean(sp.enabled));
            setCampaignBadge(sp.badge || "Campus Spotlight");
            setCampaignTitle(sp.title || "");
            setCampaignMessage(sp.message || "");
            setCampaignFlyer(sp.flyerImage || "");
            setCampaignVideoUrl(sp.videoUrl || "");
            setCampaignCtaLabel(sp.ctaLabel || "");
            setCampaignCtaUrl(sp.ctaUrl || "");
          }
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "login",
        email: loginEmail,
        password: loginPassword,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setAuthError(data?.message || "Invalid email or password.");
      return;
    }
    setLoginPassword("");
    await loadData();
  };

  const handleLogout = async () => {
    await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "logout" }),
    });
    setAuthenticated(false);
    setDb(null);
  };

  const patchAdmin = async (payload: Record<string, unknown>, toastMsg?: string) => {
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      setDb(data.db);
      if (toastMsg) flashToast(toastMsg);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    const res = await fetch("/api/admin", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: pendingDelete.type, id: pendingDelete.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setDb(data.db);
      flashToast(`Deleted ${pendingDelete.label}`);
    }
    setPendingDelete(null);
  };

  const handleAddTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCourse.trim()) return;
    await patchAdmin(
      {
        type: "tutor_add",
        name: newName,
        phone: newPhone,
        course: newCourse,
        category: newCategory,
        price: newPrice,
        bio: newBio,
      },
      `Added tutor ${newName}`
    );
    setNewName("");
    setNewPhone("");
    setNewCourse("");
    setNewBio("");
    setShowAddTutor(false);
  };

  const openEditTutor = (t: TutorRecord) => {
    setEditingTutor({ ...t });
    setEditHighlightsText((t.highlights || []).join(", "));
  };

  const handleSaveTutorEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTutor) return;
    await patchAdmin(
      {
        type: "tutor_update",
        id: editingTutor.id,
        name: editingTutor.name,
        phone: editingTutor.phone || "",
        course: editingTutor.course,
        category: editingTutor.category,
        price: editingTutor.price,
        bio: editingTutor.bio,
        availability: editingTutor.availability,
        highlights: editHighlightsText,
        image: editingTutor.image,
        active: editingTutor.active,
      },
      `Updated tutor ${editingTutor.name}`
    );
    setEditingTutor(null);
  };

  const handleEditTutorPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTutor) return;
    try {
      const compressed = await compressTutorImage(file);
      setEditingTutor({ ...editingTutor, image: compressed });
    } catch {
      flashToast("Could not process image file.");
    }
  };

  const handleQuizFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: "add" | "edit"
  ) => {
    setQuizError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(html?|xhtml)$/i.test(file.name)) {
      setQuizError("Please upload an .html or .htm quiz file.");
      return;
    }
    if (file.size > 512 * 1024) {
      setQuizError("Quiz HTML file exceeds 512 KB maximum size.");
      return;
    }
    const text = await file.text();
    if (mode === "add") {
      setQuizHtml(text);
      setQuizFileName(file.name);
      if (!quizTitle) {
        setQuizTitle(file.name.replace(/\.(html?|xhtml)$/i, "").replace(/[-_]/g, " "));
      }
    } else if (editingQuiz) {
      setEditingQuiz({ ...editingQuiz, htmlContent: text });
    }
  };

  const handleAddQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuizError("");
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "quiz_add",
        title: quizTitle,
        subject: quizSubject,
        subtitle: quizSubtitle,
        htmlContent: quizHtml,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setQuizError(data?.error || "Could not upload quiz.");
      return;
    }
    setDb(data.db);
    setQuizTitle("");
    setQuizSubtitle("");
    setQuizHtml("");
    setQuizFileName("");
    setShowAddQuiz(false);
    flashToast("Quiz uploaded, sanitized & published to /quiz");
  };

  const handleSaveQuizEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingQuiz) return;
    const res = await fetch("/api/admin", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "quiz_update",
        id: editingQuiz.id,
        title: editingQuiz.title,
        subject: editingQuiz.subject,
        subtitle: editingQuiz.subtitle,
        htmlContent: editingQuiz.htmlContent,
        active: editingQuiz.active,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      flashToast(data?.error || "Could not update quiz.");
      return;
    }
    setDb(data.db);
    setEditingQuiz(null);
    flashToast("Quiz updated & re-sanitized");
  };

  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-16 text-center text-sm text-slate-500">
        Verifying admin session...
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="max-w-md mx-auto px-4 py-14">
        <div className="elearn-card overflow-hidden">
          <div className="elearn-gradient p-6 text-white text-center">
            <div className="w-12 h-12 rounded-2xl bg-white p-1.5 mx-auto mb-3 flex items-center justify-center">
              <img
                src="/images/askme-ghana-logo.png"
                alt="ASKME Ghana"
                className="h-10 w-10 rounded-xl object-cover"
              />
            </div>
            <h1 className="text-xl font-extrabold">ASKME Admin Sign In</h1>
            <p className="text-xs text-sky-100 mt-1">
              Secure coordinator authentication
            </p>
          </div>

          <div className="p-7">
            {authError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                {authError}
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Admin Email
                </label>
                <input
                  type="email"
                  required
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="form-control"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="form-control pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#0052CC] hover:underline cursor-pointer"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-full elearn-btn-gradient text-white text-sm font-bold shadow-sm transition cursor-pointer"
              >
                Sign In to Dashboard
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  const bookings = db?.bookings ?? [];
  const applications = db?.applications ?? [];
  const tutors = db?.tutors ?? [];
  const quizzes = db?.quizzes ?? [];
  const users = (db?.users ?? []) as Omit<UserRecord, "passwordHash">[];
  const messages = db?.messages ?? [];

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    if (userFacultyFilter !== "All" && u.faculty !== userFacultyFilter) return false;
    if (userLevelFilter !== "All" && u.level !== userLevelFilter) return false;
    if (userProgramFilter !== "All" && u.program !== userProgramFilter) return false;
    if (userGenderFilter !== "All" && u.gender !== userGenderFilter) return false;
    if (
      q &&
      !u.name.toLowerCase().includes(q) &&
      !u.email.toLowerCase().includes(q) &&
      !(u.phone || "").toLowerCase().includes(q) &&
      !(u.program || "").toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });

  const filteredBookings = q
    ? bookings.filter(
        (b) =>
          b.name.toLowerCase().includes(q) ||
          b.phone.toLowerCase().includes(q) ||
          b.course.toLowerCase().includes(q) ||
          b.location.toLowerCase().includes(q)
      )
    : bookings;

  const filteredApplications = q
    ? applications.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.phone.toLowerCase().includes(q) ||
          a.expertise.toLowerCase().includes(q)
      )
    : applications;

  const filteredTutors = q
    ? tutors.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.course.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.phone || "").toLowerCase().includes(q)
      )
    : tutors;

  const filteredQuizzes = q
    ? quizzes.filter(
        (qz) =>
          qz.title.toLowerCase().includes(q) ||
          qz.subject.toLowerCase().includes(q)
      )
    : quizzes;

  const filteredMessages = q
    ? messages.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.contact.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
      )
    : messages;
  const settings = db?.settings ?? {
    aiClassroomEnabled: true,
    bookingsOpen: true,
    applicationsOpen: true,
    announcementBanner: "",
    adminPhone: "233538973984",
    smsSenderId: "BENZOSTECH",
    vynfyApiKey: "",
    freeDailyAiLimit: 2,
    paidDailyAiLimit: 10,
  };

  const renderBookingList = (list: BookingRecord[]) => (
    <div className="space-y-3">
      {list.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center bg-[#F5F7FB] rounded-2xl">
          No booking records yet. Student requests from /book appear here automatically.
        </p>
      ) : (
        list.map((b) => (
          <div
            key={b.id}
            className="p-4 rounded-2xl border border-slate-200 bg-[#F5F7FB]/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-900">{b.name}</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0047AB] font-bold">
                  {b.course}
                </span>
                <span
                  className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                    b.status === "completed"
                      ? "bg-emerald-100 text-emerald-800"
                      : b.status === "matched"
                      ? "bg-sky-100 text-[#0052CC]"
                      : b.status === "cancelled"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Phone: <strong>{b.phone}</strong> &middot; Location: {b.location}
                {b.preferredTutor ? ` · Requested: ${b.preferredTutor}` : ""}
              </p>
              <p className="text-xs text-slate-500">{b.details}</p>

              {b.smsLog && b.smsLog.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {b.smsLog.map((s, idx) => (
                    <span
                      key={idx}
                      title={s.status}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                        s.ok
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-amber-50 text-amber-800 border border-amber-200"
                      }`}
                    >
                      SMS ({s.role}): {s.ok ? "Sent" : s.status}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <select
                value={b.assignedTutor || ""}
                onChange={(e) =>
                  void patchAdmin(
                    {
                      type: "booking",
                      id: b.id,
                      assignedTutor: e.target.value,
                      status: e.target.value ? "matched" : b.status,
                    },
                    "Booking tutor updated"
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium"
              >
                <option value="">Assign tutor...</option>
                {tutors.map((t) => (
                  <option key={t.id} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </select>

              <select
                value={b.status}
                onChange={(e) =>
                  void patchAdmin(
                    { type: "booking", id: b.id, status: e.target.value },
                    "Booking status updated"
                  )
                }
                className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-bold"
              >
                <option value="pending">pending</option>
                <option value="matched">matched</option>
                <option value="completed">completed</option>
                <option value="cancelled">cancelled</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  setPendingDelete({
                    type: "booking",
                    id: b.id,
                    label: `booking for ${b.name}`,
                  })
                }
                title="Delete booking record"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold transition cursor-pointer"
              >
                <TrashIcon />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  const renderApplicationList = (list: ApplicationRecord[]) => (
    <div className="space-y-3">
      {list.length === 0 ? (
        <p className="text-sm text-slate-500 py-8 text-center bg-[#F5F7FB] rounded-2xl">
          No tutor applications yet. Submissions from /apply appear here with profile photos.
        </p>
      ) : (
        list.map((a) => (
          <div
            key={a.id}
            className="p-4 rounded-2xl border border-slate-200 bg-[#F5F7FB]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white border border-slate-200 shrink-0 shadow-xs">
                <img
                  src={a.photo || "/images/jeff.jpg"}
                  alt={a.name}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
              </div>

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">{a.name}</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0047AB] font-bold">
                    {a.expertise} (Grade {a.grade})
                  </span>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${
                      a.status === "approved"
                        ? "bg-emerald-100 text-emerald-800"
                        : a.status === "rejected"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Phone: <strong>{a.phone}</strong> &middot; {a.hours} hrs/week &middot; GH₵{a.rate}/hr
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {a.status !== "approved" && (
                <button
                  type="button"
                  onClick={() =>
                    void patchAdmin(
                      { type: "application", id: a.id, status: "approved" },
                      `${a.name} approved and published to /tutors`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs cursor-pointer transition"
                >
                  <span>Approve &amp; Publish</span>
                </button>
              )}
              {a.status !== "rejected" && (
                <button
                  type="button"
                  onClick={() =>
                    void patchAdmin(
                      { type: "application", id: a.id, status: "rejected" },
                      `Application marked rejected`
                    )
                  }
                  className="px-3.5 py-2 rounded-full border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer transition"
                >
                  Reject
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  setPendingDelete({
                    type: "application",
                    id: a.id,
                    label: `application from ${a.name}`,
                  })
                }
                title="Delete tutor application"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer transition"
              >
                <TrashIcon />
                <span>Remove</span>
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );

  // Analytics computations for Overview
  const todayStr = new Date().toISOString().slice(0, 10);
  const aiLessonsToday = users.reduce(
    (sum, u) => sum + (u.dailyAiUsage?.date === todayStr ? u.dailyAiUsage.count : 0),
    0
  );
  const activeTutorsCount = tutors.filter((t) => t.active).length;
  const unreadMessagesCount = messages.filter((m) => m.status === "unread").length;
  const pendingBookingsCount = bookings.filter((b) => b.status === "pending").length;
  const paidUsersCount = users.filter((u) => u.plan === "paid").length;
  const freeUsersCount = users.length - paidUsersCount;

  // Donut breakdown: Students vs Bookings vs Active Tutors
  const donutTotal = Math.max(1, users.length + bookings.length + activeTutorsCount);
  const seg1Pct = Math.round((users.length / donutTotal) * 100);
  const seg2Pct = Math.round((bookings.length / donutTotal) * 100);
  const seg3Pct = Math.max(0, 100 - seg1Pct - seg2Pct);
  const circumference = 2 * Math.PI * 38;
  const seg1Len = (seg1Pct / 100) * circumference;
  const seg2Len = (seg2Pct / 100) * circumference;
  const seg3Len = (seg3Pct / 100) * circumference;

  // Faculty distribution bars
  const facultyCounts = FACULTY_NAMES.map((fac) => ({
    name: fac.replace(/^Faculty of |^School of /, ""),
    count: users.filter((u) => u.faculty === fac).length,
  }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const topFacultyBars =
    users.length > 0
      ? facultyCounts.map((f) => ({
          label: f.name,
          pct: Math.max(8, Math.round((f.count / users.length) * 100)),
          count: f.count,
        }))
      : [
          { label: "Computing & Math (FCMS)", pct: 45, count: 0 },
          { label: "Engineering (FoE)", pct: 35, count: 0 },
          { label: "Mining & Minerals (FMMT)", pct: 20, count: 0 },
        ];

  // Weekly calendar strip centered on current date + weekOffset
  const baseDate = new Date();
  baseDate.setDate(baseDate.getDate() + weekOffset * 7);
  const dayOfWeek = (baseDate.getDay() + 6) % 7; // Mon=0..Sun=6
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() - dayOfWeek);
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const isToday =
      d.toDateString() === new Date().toDateString();
    return {
      label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
      dateNum: d.getDate(),
      isToday,
    };
  });
  const calendarMonthLabel = monday.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const navItems: { key: Tab; label: string; badge?: number; icon: React.ReactNode }[] = [
    {
      key: "overview",
      label: "Dashboard",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      key: "users",
      label: "Users DB",
      badge: users.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      ),
    },
    {
      key: "bookings",
      label: "Bookings",
      badge: bookings.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      key: "applications",
      label: "Applications",
      badge: applications.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
        </svg>
      ),
    },
    {
      key: "tutors",
      label: "Manage Tutors",
      badge: tutors.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
        </svg>
      ),
    },
    {
      key: "quizzes",
      label: "HTML Quizzes",
      badge: quizzes.length,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      key: "messages",
      label: "Messages",
      badge: unreadMessagesCount > 0 ? unreadMessagesCount : undefined,
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      key: "campaign",
      label: "Campaign & Ads",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
        </svg>
      ),
    },
    {
      key: "settings",
      label: "Settings",
      icon: (
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#F3F5FA] flex text-slate-900">
      {savedToast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-[#0022FF] text-white text-xs font-bold shadow-xl">
          {savedToast}
        </div>
      )}

      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Black Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 shrink-0 bg-[#05070B] text-white flex flex-col justify-between p-5 transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="space-y-8 overflow-y-auto pr-1">
          {/* Brand Logo */}
          <div className="flex items-center justify-between px-2 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#0022FF] flex items-center justify-center font-black text-white text-sm shadow-md">
                A
              </div>
              <span className="text-lg font-extrabold tracking-wider text-white">
                ASKME
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-slate-400 hover:text-white cursor-pointer"
              aria-label="Close sidebar"
            >
              &times;
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const isActive = tab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setTab(item.key);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-2.5 rounded-full text-xs font-bold transition cursor-pointer ${
                    isActive
                      ? "bg-[#0022FF] text-white shadow-[0_6px_18px_rgba(0,34,255,0.45)]"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === "number" && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pinned Logout Button */}
        <div className="pt-4 border-t border-white/10">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#0022FF] hover:bg-[#001AE0] text-white text-xs font-extrabold tracking-wider uppercase shadow-[0_6px_18px_rgba(0,34,255,0.35)] transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>LOGOUT</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Top Electric Blue Header Bar */}
        <header className="bg-[#0022FF] text-white rounded-2xl px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div className="flex items-center gap-3 flex-1 min-w-[200px] max-w-md">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/15 hover:bg-white/25 text-white cursor-pointer"
              aria-label="Open menu"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="relative flex-1">
              <svg
                className="w-4 h-4 text-white/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search students, bookings, tutors, quizzes..."
                className="w-full bg-white/10 border border-white/30 rounded-full pl-10 pr-8 py-1.5 text-xs text-white placeholder-white/70 focus:outline-none focus:bg-white/20"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/80 hover:text-white text-xs font-bold cursor-pointer"
                >
                  &times;
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={() => void loadData()}
              title="Refresh Data"
              className="p-2 rounded-full hover:bg-white/15 text-white/90 hover:text-white transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => setTab("messages")}
              title="Inbox Messages"
              className="relative p-2 rounded-full hover:bg-white/15 text-white/90 hover:text-white transition cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              {unreadMessagesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-300" />
              )}
            </button>
            <a
              href="/"
              title="View Public Site"
              className="p-2 rounded-full hover:bg-white/15 text-white/90 hover:text-white transition"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
            </a>

            <div className="h-6 w-px bg-white/25 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-xs font-extrabold uppercase tracking-wide">
                  JEFF BOAKYE
                </p>
                <p className="text-[10px] text-white/75">{adminEmail}</p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white text-[#0022FF] font-black text-xs flex items-center justify-center ring-2 ring-white/50">
                JB
              </div>
            </div>
          </div>
        </header>

        {q && (
          <section className="bg-white rounded-2xl p-5 border border-blue-200 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold text-slate-900">
                Search Results for &ldquo;{searchQuery.trim()}&rdquo;
              </h2>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-xs font-bold text-[#0022FF] hover:underline cursor-pointer"
              >
                Clear Search
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <button
                type="button"
                onClick={() => setTab("users")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">Students</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredUsers.length} match(es)</p>
                {filteredUsers[0] && (
                  <p className="text-xs text-slate-700 truncate mt-0.5">{filteredUsers[0].name} &middot; {filteredUsers[0].phone}</p>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab("bookings")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">Bookings</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredBookings.length} match(es)</p>
                {filteredBookings[0] && (
                  <p className="text-xs text-slate-700 truncate mt-0.5">{filteredBookings[0].name} &middot; {filteredBookings[0].course}</p>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab("tutors")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">Tutors</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredTutors.length} match(es)</p>
                {filteredTutors[0] && (
                  <p className="text-xs text-slate-700 truncate mt-0.5">{filteredTutors[0].name} &middot; {filteredTutors[0].course}</p>
                )}
              </button>
              <button
                type="button"
                onClick={() => setTab("applications")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">Applications</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredApplications.length} match(es)</p>
              </button>
              <button
                type="button"
                onClick={() => setTab("quizzes")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">HTML Quizzes</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredQuizzes.length} match(es)</p>
              </button>
              <button
                type="button"
                onClick={() => setTab("messages")}
                className="text-left p-3.5 rounded-xl bg-[#F5F7FB] hover:bg-blue-50 border border-slate-200 cursor-pointer"
              >
                <p className="text-[11px] font-bold text-slate-500">Messages</p>
                <p className="text-lg font-extrabold text-[#0022FF]">{filteredMessages.length} match(es)</p>
              </button>
            </div>
          </section>
        )}

        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Left 8 Columns: 3 KPI Cards + Area Chart + Weekly Calendar */}
              <div className="lg:col-span-8 space-y-6">
                {/* 3 KPI Cards */}
                <div className="grid gap-4 sm:grid-cols-3">
                  {/* Card 1: Students */}
                  <button
                    type="button"
                    onClick={() => setTab("users")}
                    className="text-left bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs hover:shadow-md transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#0022FF] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-500">Students</p>
                        <p className="text-2xl font-extrabold text-slate-900">
                          {users.length}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] font-bold text-emerald-600 mt-3">
                      {freeUsersCount} Free &middot; {paidUsersCount} Paid
                    </p>
                  </button>

                  {/* Card 2: Bookings */}
                  <button
                    type="button"
                    onClick={() => setTab("bookings")}
                    className="text-left bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs hover:shadow-md transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EEF2FF] text-[#0022FF] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-slate-500">Bookings</p>
                        <p className="text-2xl font-extrabold text-slate-900">
                          {bookings.length}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] font-bold text-amber-600 mt-3">
                      {pendingBookingsCount} pending match
                    </p>
                  </button>

                  {/* Card 3: Electric Blue Highlight Card */}
                  <button
                    type="button"
                    onClick={() => setTab("tutors")}
                    className="text-left bg-[#0022FF] text-white rounded-2xl p-5 shadow-[0_10px_25px_rgba(0,34,255,0.28)] hover:bg-[#001CE0] transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-white/80">
                          AI Lessons Today
                        </p>
                        <p className="text-2xl font-extrabold text-white">
                          {aiLessonsToday}
                        </p>
                      </div>
                    </div>
                    <p className="text-[11px] font-bold text-white/85 mt-3">
                      {activeTutorsCount} active tutors live
                    </p>
                  </button>
                </div>

                {/* Smooth Blue Area Chart */}
                <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/70 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-sm font-extrabold text-slate-900">
                        Platform Activity Trend
                      </h2>
                      <p className="text-[11px] text-slate-500">
                        Bookings, student signups &amp; AI classroom sessions
                      </p>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#EEF2FF] text-[#0022FF] text-[11px] font-extrabold">
                      {users.length + bookings.length + quizzes.length} total records
                    </span>
                  </div>
                  <div className="w-full overflow-hidden">
                    <svg viewBox="0 0 600 185" className="w-full h-44">
                      <defs>
                        <linearGradient id="askmeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#0022FF" stopOpacity="0.88" />
                          <stop offset="100%" stopColor="#0022FF" stopOpacity="0.06" />
                        </linearGradient>
                      </defs>
                      {[30, 65, 100, 135].map((y) => (
                        <line
                          key={y}
                          x1="36"
                          y1={y}
                          x2="585"
                          y2={y}
                          stroke="#E2E8F0"
                          strokeWidth="1"
                        />
                      ))}
                      {[
                        { y: 34, label: "100" },
                        { y: 69, label: "80" },
                        { y: 104, label: "60" },
                        { y: 139, label: "40" },
                      ].map((t) => (
                        <text
                          key={t.label}
                          x="6"
                          y={t.y}
                          fontSize="10"
                          fill="#94A3B8"
                          fontWeight="600"
                        >
                          {t.label}
                        </text>
                      ))}
                      <path
                        d="M 40 128 C 75 128, 90 105, 120 110 C 150 115, 165 130, 195 126 C 225 122, 240 96, 270 100 C 300 104, 315 118, 345 104 C 375 90, 395 36, 430 40 C 465 44, 480 78, 510 86 C 540 94, 555 104, 580 106 L 580 155 L 40 155 Z"
                        fill="url(#askmeAreaGrad)"
                      />
                      <path
                        d="M 40 128 C 75 128, 90 105, 120 110 C 150 115, 165 130, 195 126 C 225 122, 240 96, 270 100 C 300 104, 315 118, 345 104 C 375 90, 395 36, 430 40 C 465 44, 480 78, 510 86 C 540 94, 555 104, 580 106"
                        fill="none"
                        stroke="#0022FF"
                        strokeWidth="2.5"
                      />
                      <circle cx="430" cy="40" r="4.5" fill="#0022FF" stroke="#FFFFFF" strokeWidth="2" />
                      <text x="372" y="28" fontSize="10" fontWeight="800" fill="#0F172A">
                        Peak Activity
                      </text>
                      {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"].map(
                        (m, idx) => (
                          <text
                            key={m}
                            x={45 + idx * 65}
                            y="174"
                            fontSize="10"
                            fill="#64748B"
                            fontWeight="600"
                          >
                            {m}
                          </text>
                        )
                      )}
                    </svg>
                  </div>
                </div>

                {/* Weekly Calendar Strip */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-extrabold text-slate-900">
                      {calendarMonthLabel}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setWeekOffset((w) => w - 1)}
                        className="w-7 h-7 rounded-full border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold cursor-pointer"
                        aria-label="Previous week"
                      >
                        &lsaquo;
                      </button>
                      <button
                        type="button"
                        onClick={() => setWeekOffset((w) => w + 1)}
                        className="w-7 h-7 rounded-full border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-bold cursor-pointer"
                        aria-label="Next week"
                      >
                        &rsaquo;
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-7 gap-2 text-center">
                    {weekDays.map((d) => (
                      <div
                        key={d.label}
                        className={`py-2.5 rounded-full flex flex-col items-center justify-center transition ${
                          d.isToday
                            ? "bg-[#0022FF] text-white shadow-[0_6px_16px_rgba(0,34,255,0.35)]"
                            : "text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`text-[10px] font-bold ${
                            d.isToday ? "text-white/85" : "text-slate-400"
                          }`}
                        >
                          {d.label}
                        </span>
                        <span className="text-sm font-extrabold mt-0.5">
                          {d.dateNum}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right 4 Columns: Donut Breakdown + Top Faculties Horizontal Bars */}
              <div className="lg:col-span-4 space-y-6">
                {/* Donut Chart Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900">
                    Platform Breakdown
                  </h3>
                  <div className="flex items-center justify-between gap-4">
                    <div className="relative w-32 h-32 shrink-0">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#E2E8F0"
                          strokeWidth="12"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#0022FF"
                          strokeWidth="12"
                          strokeDasharray={`${seg1Len} ${circumference}`}
                          strokeDashoffset="0"
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#05070B"
                          strokeWidth="12"
                          strokeDasharray={`${seg2Len} ${circumference}`}
                          strokeDashoffset={-seg1Len}
                        />
                        <circle
                          cx="50"
                          cy="50"
                          r="38"
                          fill="none"
                          stroke="#CBD5E1"
                          strokeWidth="12"
                          strokeDasharray={`${seg3Len} ${circumference}`}
                          strokeDashoffset={-(seg1Len + seg2Len)}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-[9px] font-bold text-slate-400">
                          Total
                        </span>
                        <span className="text-lg font-black text-slate-900">
                          {users.length + bookings.length + activeTutorsCount}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs flex-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#0022FF] shrink-0" />
                        <span className="font-bold text-slate-700">
                          Students ({users.length})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#05070B] shrink-0" />
                        <span className="font-bold text-slate-700">
                          Bookings ({bookings.length})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-300 shrink-0" />
                        <span className="font-bold text-slate-700">
                          Tutors ({activeTutorsCount})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Top Faculties / Activity Sources Card */}
                <div className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-extrabold text-slate-900">
                      Top UMaT Faculties
                    </h3>
                    <button
                      type="button"
                      onClick={() => setTab("users")}
                      className="text-[11px] font-bold text-[#0022FF] hover:underline cursor-pointer"
                    >
                      Users DB &rarr;
                    </button>
                  </div>
                  <div className="space-y-4">
                    {topFacultyBars.map((item, idx) => (
                      <div key={item.label} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-700 truncate pr-2">
                            {item.label}
                          </span>
                          <span className="font-extrabold text-slate-900 shrink-0">
                            {item.pct}%
                          </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              idx === 1 ? "bg-[#05070B]" : "bg-[#0022FF]"
                            }`}
                            style={{ width: `${item.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Actions Card */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-xs space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Quick Coordinator Actions
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("quizzes")}
                      className="px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-blue-100 text-[#0022FF] text-xs font-bold cursor-pointer"
                    >
                      + Upload Quiz
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("settings")}
                      className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      AI &amp; SMS Limits
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Bookings & Applications below the Analytics Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Recent Booking Records
                    </h2>
                    <p className="text-xs text-slate-500">
                      Vynfy SMS ({settings.smsSenderId}) notifications logged
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("bookings")}
                    className="text-xs font-bold text-[#0022FF] hover:underline cursor-pointer"
                  >
                    View All &rarr;
                  </button>
                </div>
                {renderBookingList(bookings.slice(0, 3))}
              </section>

              <section className="bg-white rounded-2xl p-6 border border-slate-200/70 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900">
                      Tutor Applications
                    </h2>
                    <p className="text-xs text-slate-500">
                      {applications.filter((a) => a.status === "pending").length} awaiting review
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab("applications")}
                    className="text-xs font-bold text-[#0022FF] hover:underline cursor-pointer"
                  >
                    View All &rarr;
                  </button>
                </div>
                {renderApplicationList(applications.slice(0, 3))}
              </section>
            </div>
          </div>
        )}

      {tab === "users" && (
        <section className="elearn-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Registered Users Database ({filteredUsers.length} / {users.length})
              </h2>
              <p className="text-xs text-slate-500">
                Filter students by Faculty, Level, Program, and Gender. Access phone numbers for SMS campaigns.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                const phones = filteredUsers.map((u) => u.phone).filter(Boolean).join(", ");
                if (!phones) return flashToast("No phone numbers in current filter.");
                void navigator.clipboard.writeText(phones);
                flashToast(`Copied ${filteredUsers.length} phone number(s) for SMS`);
              }}
              className="px-4 py-2 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
            >
              Copy Filtered Phone Numbers
            </button>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 bg-[#F5F7FB] p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Faculty</label>
              <select
                value={userFacultyFilter}
                onChange={(e) => setUserFacultyFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="All">All Faculties</option>
                {FACULTY_NAMES.map((f) => (
                  <option key={f} value={f}>{f}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Level</label>
              <select
                value={userLevelFilter}
                onChange={(e) => setUserLevelFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="All">All Levels</option>
                {ACADEMIC_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>Level {lv}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Program</label>
              <select
                value={userProgramFilter}
                onChange={(e) => setUserProgramFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="All">All Programs</option>
                {ALL_PROGRAMS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Gender</label>
              <select
                value={userGenderFilter}
                onChange={(e) => setUserGenderFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
              >
                <option value="All">All Genders</option>
                {GENDERS.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
          </div>

          {(() => {
            const refCounts: Record<string, number> = {};
            for (const usr of users) {
              if (usr.referredBy) {
                refCounts[usr.referredBy] = (refCounts[usr.referredBy] || 0) + 1;
              }
            }
            const topSources = Object.entries(refCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5);
            if (topSources.length === 0) return null;
            return (
              <div className="flex flex-wrap items-center gap-2 bg-[#EEF2FF] border border-blue-200/80 px-4 py-3 rounded-2xl">
                <span className="text-xs font-extrabold text-[#0022FF] mr-1">
                  Top Referrers &amp; Ad Tags:
                </span>
                {topSources.map(([code, cnt]) => {
                  const owner = users.find((u) => u.referralCode === code);
                  return (
                    <span
                      key={code}
                      className="px-2.5 py-1 rounded-full bg-white border border-blue-200 text-[11px] font-bold text-slate-800"
                    >
                      {owner ? `${owner.name.split(" ")[0]} (${code})` : code}:{" "}
                      <strong className="text-[#0022FF]">{cnt}</strong>
                    </span>
                  );
                })}
              </div>
            );
          })()}

          {filteredUsers.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center bg-[#F5F7FB] rounded-2xl">
              No users match the selected filters yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-3 px-3">Student</th>
                    <th className="py-3 px-3">Phone (SMS)</th>
                    <th className="py-3 px-3">Faculty / Program</th>
                    <th className="py-3 px-3">Level</th>
                    <th className="py-3 px-3">Gender</th>
                    <th className="py-3 px-3">Referrals</th>
                    <th className="py-3 px-3">Plan / AI Today</th>
                    <th className="py-3 px-3">Role (Server)</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => {
                    const invitedCount = users.filter(
                      (other) => other.referredBy && other.referredBy === u.referralCode
                    ).length;
                    return (
                    <tr key={u.id} className="hover:bg-blue-50/40">
                      <td className="py-3 px-3">
                        <p className="font-bold text-slate-900">{u.name}</p>
                        <p className="text-[11px] text-slate-500">{u.email}</p>
                      </td>
                      <td className="py-3 px-3 font-mono font-semibold text-[#0047AB]">
                        {u.phone}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-semibold text-slate-800">{u.program}</p>
                        <p className="text-[11px] text-slate-500">{u.faculty}</p>
                      </td>
                      <td className="py-3 px-3 font-semibold">Level {u.level}</td>
                      <td className="py-3 px-3">{u.gender}</td>
                      <td className="py-3 px-3">
                        <p className="font-mono font-bold text-[#0022FF] text-[11px]">
                          {u.referralCode} ({invitedCount})
                        </p>
                        {u.referredBy && (
                          <p className="text-[10px] text-slate-500">
                            Via: <strong>{u.referredBy}</strong>
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={u.plan || "free"}
                            onChange={(e) =>
                              void patchAdmin(
                                { type: "user_plan", id: u.id, plan: e.target.value },
                                `Updated ${u.name} to ${e.target.value} plan`
                              )
                            }
                            className={`px-2 py-1 rounded-lg border text-xs font-bold ${
                              u.plan === "paid"
                                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                : "border-slate-300 bg-white text-slate-700"
                            }`}
                          >
                            <option value="free">Free ({settings.freeDailyAiLimit ?? 2}/day)</option>
                            <option value="paid">Paid ({settings.paidDailyAiLimit ?? 10}/day)</option>
                          </select>
                          <span className="text-[11px] font-mono text-slate-500">
                            {u.dailyAiUsage?.date === new Date().toISOString().slice(0, 10)
                              ? u.dailyAiUsage.count
                              : 0}
                            /{u.plan === "paid" ? settings.paidDailyAiLimit ?? 10 : settings.freeDailyAiLimit ?? 2}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void patchAdmin(
                                { type: "user_reset_usage", id: u.id },
                                `Reset today's AI usage for ${u.name}`
                              )
                            }
                            className="text-[10px] font-bold text-[#0052CC] hover:underline cursor-pointer"
                          >
                            Reset
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role === "admin" ? "admin" : "student"}
                          onChange={(e) =>
                            void patchAdmin(
                              { type: "user_role", id: u.id, role: e.target.value },
                              `Updated role for ${u.name} to ${e.target.value}`
                            )
                          }
                          className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-xs font-bold"
                        >
                          <option value="student">student</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              type: "user",
                              id: u.id,
                              label: `user account ${u.name}`,
                            })
                          }
                          title={`Remove ${u.name}`}
                          className="p-1.5 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer"
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {tab === "bookings" && (
        <section className="elearn-card p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Booking Records ({bookings.length})
          </h2>
          {renderBookingList(bookings)}
        </section>
      )}

      {tab === "applications" && (
        <section className="elearn-card p-6 space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Become a Tutor Applications ({applications.length})
          </h2>
          {renderApplicationList(applications)}
        </section>
      )}

      {tab === "tutors" && (
        <section className="elearn-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Manage Published Tutors
              </h2>
              <p className="text-xs text-slate-500">
                Add, edit details, update SMS numbers, or hide tutors from /tutors.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddTutor(!showAddTutor)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold shadow-sm cursor-pointer transition"
            >
              <PlusIcon />
              <span>{showAddTutor ? "Close Form" : "Add New Tutor"}</span>
            </button>
          </div>

          {showAddTutor && (
            <form
              onSubmit={handleAddTutor}
              className="p-5 rounded-2xl bg-[#F5F7FB] border border-blue-200 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tutor Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Kwesi Appiah"
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone for SMS Alerts
                </label>
                <input
                  type="tel"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  placeholder="233551234567"
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Course *
                </label>
                <input
                  type="text"
                  required
                  value={newCourse}
                  onChange={(e) => setNewCourse(e.target.value)}
                  placeholder="e.g. Linear Algebra"
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Category
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Session Price
                </label>
                <input
                  type="text"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Short Bio
                </label>
                <input
                  type="text"
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  placeholder="Course experience & focus..."
                  className="form-control"
                />
              </div>
              <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddTutor(false)}
                  className="px-4 py-2 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  <PlusIcon />
                  <span>Save &amp; Publish Tutor</span>
                </button>
              </div>
            </form>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {tutors.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-2xl border border-slate-200 bg-white flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="w-14 h-14 rounded-2xl object-cover object-[50%_20%] shrink-0 border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 truncate">
                      {t.name}
                    </p>
                    <p className="text-xs text-[#0047AB] font-semibold truncate">
                      {t.course} &middot; {t.price}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      SMS: {t.phone || "Uses Admin Fallback"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditTutor(t)}
                    title={`Edit ${t.name}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0047AB] text-xs font-bold cursor-pointer transition"
                  >
                    <EditIcon />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void patchAdmin(
                        { type: "tutor_toggle", id: t.id, active: !t.active },
                        `Updated ${t.name} visibility`
                      )
                    }
                    className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition ${
                      t.active
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                    }`}
                  >
                    {t.active ? "Visible" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPendingDelete({
                        type: "tutor",
                        id: t.id,
                        label: `tutor ${t.name}`,
                      })
                    }
                    title={`Remove ${t.name}`}
                    className="p-2 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer transition"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "quizzes" && (
        <section className="elearn-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                HTML Practice Quizzes (Sandboxed)
              </h2>
              <p className="text-xs text-slate-500">
                Upload interactive HTML quiz files. Automatically sanitized against XSS, cookie/storage theft, network exfiltration, and SQL injection, and rendered in a CSP-locked sandbox.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAddQuiz(!showAddQuiz)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold shadow-sm cursor-pointer transition"
            >
              <PlusIcon />
              <span>{showAddQuiz ? "Close Uploader" : "Upload HTML Quiz"}</span>
            </button>
          </div>

          {showAddQuiz && (
            <form
              onSubmit={handleAddQuiz}
              className="p-5 rounded-2xl bg-[#F5F7FB] border border-blue-200 space-y-4"
            >
              {quizError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                  {quizError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={quizTitle}
                    onChange={(e) => setQuizTitle(e.target.value)}
                    placeholder="e.g. Eigenvalues Mock Test"
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Course / Subject *
                  </label>
                  <input
                    type="text"
                    required
                    list="askme-quiz-courses"
                    value={quizSubject}
                    onChange={(e) => setQuizSubject(e.target.value)}
                    placeholder="Select or type course..."
                    className="form-control"
                  />
                  <datalist id="askme-quiz-courses">
                    {QUIZ_COURSES.map((course) => (
                      <option key={course} value={course} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subtitle / Description
                  </label>
                  <input
                    type="text"
                    value={quizSubtitle}
                    onChange={(e) => setQuizSubtitle(e.target.value)}
                    placeholder="e.g. 25 Past Questions"
                    className="form-control"
                  />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-dashed border-blue-200 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Upload .html / .htm Quiz File (Max 512 KB)
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Self-contained HTML/CSS/JS quiz. External scripts, fetch/XHR, cookies, and parent access are stripped automatically.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-200 text-[#0047AB] text-xs font-bold hover:bg-blue-100 cursor-pointer">
                  <span>{quizFileName ? `Selected: ${quizFileName}` : "Choose HTML File"}</span>
                  <input
                    type="file"
                    accept=".html,.htm"
                    onChange={(e) => void handleQuizFileUpload(e, "add")}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  HTML Source Preview / Paste HTML *
                </label>
                <textarea
                  rows={5}
                  required
                  value={quizHtml}
                  onChange={(e) => setQuizHtml(e.target.value)}
                  placeholder="Paste HTML quiz content or upload a .html file above..."
                  className="form-control font-mono text-xs"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuiz(false)}
                  className="px-4 py-2 rounded-full border border-slate-300 bg-white text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-6 py-2 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  <PlusIcon />
                  <span>Sanitize &amp; Publish Quiz</span>
                </button>
              </div>
            </form>
          )}

          {quizzes.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center bg-[#F5F7FB] rounded-2xl">
              No custom HTML quizzes uploaded yet. Click &ldquo;Upload HTML Quiz&rdquo; above to add one.
            </p>
          ) : (
            <div className="space-y-3">
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F5F7FB]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">{q.title}</span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0047AB] font-bold">
                        {q.subject}
                      </span>
                      <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                        CSP Sandboxed
                      </span>
                    </div>
                    {q.subtitle && (
                      <p className="text-xs text-slate-600">{q.subtitle}</p>
                    )}
                    <p className="text-[11px] text-slate-500">
                      {q.securityReport.blockedPatterns.length > 0
                        ? `Sanitizer blocked: ${q.securityReport.blockedPatterns.join(", ")}`
                        : "Clean HTML — zero dangerous patterns detected"}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingQuiz({ ...q })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 hover:bg-blue-100 text-[#0047AB] text-xs font-bold cursor-pointer"
                    >
                      <EditIcon />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void patchAdmin(
                          { type: "quiz_toggle", id: q.id, active: !q.active },
                          `Updated ${q.title} visibility`
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                        q.active
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                      }`}
                    >
                      {q.active ? "Visible" : "Hidden"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          type: "quiz",
                          id: q.id,
                          label: `quiz "${q.title}"`,
                        })
                      }
                      title={`Delete ${q.title}`}
                      className="p-2 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "messages" && (
        <section className="elearn-card p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Contact Form Messages
              </h2>
              <p className="text-xs text-slate-500">
                Inquiries submitted via /contact.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-[#F5F7FB] border border-slate-200 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <strong>Unread:</strong> New inquiry awaiting reply
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                <strong>Resolved:</strong> Admin has replied to or closed the inquiry
              </span>
            </div>
          </div>

          {messages.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center bg-[#F5F7FB] rounded-2xl">
              No contact inquiries yet. Submissions from /contact appear here.
            </p>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-[#F5F7FB]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-sm text-slate-900">{m.name}</p>
                      <span className="text-xs text-slate-500">({m.contact})</span>
                      <span
                        title={
                          m.status === "resolved"
                            ? "Resolved = the admin has replied to or closed the inquiry"
                            : "Unread = new inquiry awaiting an admin response"
                        }
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          m.status === "resolved"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {m.status === "resolved"
                          ? "Resolved (Closed / Replied)"
                          : "Unread (Needs Reply)"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5">{m.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      title={
                        m.status === "unread"
                          ? "Click once you have replied to or closed this inquiry"
                          : "Reopen inquiry as Unread"
                      }
                      onClick={() =>
                        void patchAdmin(
                          {
                            type: "message",
                            id: m.id,
                            status: m.status === "unread" ? "resolved" : "unread",
                          },
                          m.status === "unread"
                            ? "Marked as Resolved (admin replied/closed)"
                            : "Reopened as Unread"
                        )
                      }
                      className={`px-3.5 py-2 rounded-full text-xs font-bold cursor-pointer transition ${
                        m.status === "resolved"
                          ? "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                          : "bg-emerald-600 hover:bg-emerald-700 text-white"
                      }`}
                    >
                      {m.status === "resolved" ? "Reopen Inquiry" : "Mark Resolved"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          type: "message",
                          id: m.id,
                          label: `message from ${m.name}`,
                        })
                      }
                      title="Delete message"
                      className="p-2 rounded-full border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 cursor-pointer transition"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "campaign" && (
        <section className="elearn-card p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Campaign Flyer &amp; Video Spotlight
              </h2>
              <p className="text-xs text-slate-500">
                Upload your campaign flyer and video here. Keep it OFF while growing student numbers, then flip it ON during campaign season to publish on Home &amp; AI Class.
              </p>
            </div>
            <label className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-slate-200 bg-[#F5F7FB] cursor-pointer">
              <input
                type="checkbox"
                checked={campaignEnabled}
                onChange={(e) => setCampaignEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#0022FF]"
              />
              <span className="text-xs font-extrabold text-slate-800">
                {campaignEnabled ? "Spotlight LIVE (ON)" : "Spotlight Hidden (OFF)"}
              </span>
            </label>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Badge Label
                </label>
                <input
                  type="text"
                  value={campaignBadge}
                  onChange={(e) => setCampaignBadge(e.target.value)}
                  placeholder="e.g. Campus Spotlight /SRC 2027"
                  className="form-control"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Headline / Title
                </label>
                <input
                  type="text"
                  value={campaignTitle}
                  onChange={(e) => setCampaignTitle(e.target.value)}
                  placeholder="e.g. Vote Jeff Gyamfi Boakye — Proven Builder of ASKME"
                  className="form-control"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campaign Message / Manifesto Summary
                </label>
                <textarea
                  rows={4}
                  value={campaignMessage}
                  onChange={(e) => setCampaignMessage(e.target.value)}
                  placeholder="Share your message to UMaT students..."
                  className="form-control"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Button Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={campaignCtaLabel}
                    onChange={(e) => setCampaignCtaLabel(e.target.value)}
                    placeholder="e.g. Join WhatsApp Group"
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Button Link (Optional)
                  </label>
                  <input
                    type="text"
                    value={campaignCtaUrl}
                    onChange={(e) => setCampaignCtaUrl(e.target.value)}
                    placeholder="https://..."
                    className="form-control"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Campaign Flyer (PNG/JPG)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      try {
                        const dataUrl = await compressTutorImage(file);
                        setCampaignFlyer(dataUrl);
                      } catch {
                        flashToast("Could not process flyer image.");
                      }
                    }}
                    className="text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#EEF2FF] file:text-[#0022FF] hover:file:bg-blue-100 cursor-pointer"
                  />
                  {campaignFlyer && (
                    <button
                      type="button"
                      onClick={() => setCampaignFlyer("")}
                      className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
                    >
                      Remove Flyer
                    </button>
                  )}
                </div>
                {campaignFlyer && (
                  <img
                    src={campaignFlyer}
                    alt="Campaign flyer preview"
                    className="mt-3 max-h-48 rounded-2xl border border-slate-200 object-contain bg-slate-50"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Campaign Video URL (YouTube, TikTok, or MP4)
                </label>
                <input
                  type="text"
                  value={campaignVideoUrl}
                  onChange={(e) => setCampaignVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... or https://.../video.mp4"
                  className="form-control"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  YouTube links and direct .mp4 videos embed automatically on the page.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                void patchAdmin(
                  {
                    type: "settings",
                    settings: {
                      campaignSpotlight: {
                        enabled: campaignEnabled,
                        badge: campaignBadge,
                        title: campaignTitle,
                        message: campaignMessage,
                        flyerImage: campaignFlyer,
                        videoUrl: campaignVideoUrl,
                        ctaLabel: campaignCtaLabel,
                        ctaUrl: campaignCtaUrl,
                      },
                    },
                  },
                  campaignEnabled
                    ? "Campaign Spotlight saved & published LIVE!"
                    : "Campaign Spotlight saved (currently hidden)"
                )
              }
              className="px-6 py-2.5 rounded-full bg-[#0022FF] hover:bg-[#001AE0] text-white text-xs font-extrabold cursor-pointer"
            >
              Save Campaign Spotlight
            </button>
          </div>
        </section>
      )}

      {tab === "settings" && (
        <section className="elearn-card p-6 space-y-6">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Vynfy SMS &amp; Platform Activity Controls
            </h2>
            <p className="text-xs text-slate-500">
              Configure SMS dispatch (vynfy.com) and toggle booking/application availability.
            </p>
          </div>

          {/* Daily AI Usage Limit Controls */}
          <div className="p-5 rounded-2xl bg-[#F5F7FB] border border-blue-200 space-y-4 max-w-2xl">
            <h3 className="text-sm font-extrabold text-[#0047AB]">
              Daily AI Classroom Limits (Per Student)
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Free Plan Limit (Lessons / Day)
                </label>
                <input
                  type="number"
                  min={0}
                  value={freeLimitInput}
                  onChange={(e) => setFreeLimitInput(e.target.value)}
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Paid Plan Limit (Lessons / Day)
                </label>
                <input
                  type="number"
                  min={1}
                  value={paidLimitInput}
                  onChange={(e) => setPaidLimitInput(e.target.value)}
                  className="form-control"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                void patchAdmin(
                  {
                    type: "settings",
                    settings: {
                      freeDailyAiLimit: Math.max(0, Number(freeLimitInput) || 2),
                      paidDailyAiLimit: Math.max(1, Number(paidLimitInput) || 10),
                    },
                  },
                  "Daily AI limits updated"
                )
              }
              className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
            >
              Save AI Usage Limits
            </button>
          </div>

          <div className="p-5 rounded-2xl bg-[#F5F7FB] border border-blue-200 space-y-4 max-w-2xl">
            <h3 className="text-sm font-extrabold text-[#0047AB]">
              Booking SMS Settings (Vynfy · 3-Way Alert)
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Sender ID (Max 11 chars)
                </label>
                <input
                  type="text"
                  maxLength={11}
                  value={senderIdInput}
                  onChange={(e) => setSenderIdInput(e.target.value)}
                  className="form-control"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Admin Notification Phone
                </label>
                <input
                  type="tel"
                  value={adminPhoneInput}
                  onChange={(e) => setAdminPhoneInput(e.target.value)}
                  placeholder="233538973984"
                  className="form-control"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Vynfy API Key (X-API-Key)
              </label>
              <input
                type="password"
                value={vynfyKeyInput}
                onChange={(e) => setVynfyKeyInput(e.target.value)}
                placeholder="Paste your vynfy.com API key (or set VYNFY_API_KEY in .env.local)"
                className="form-control"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                void patchAdmin(
                  {
                    type: "settings",
                    settings: {
                      smsSenderId: senderIdInput.trim() || "BENZOSTECH",
                      adminPhone: adminPhoneInput.trim() || "233538973984",
                      vynfyApiKey: vynfyKeyInput.trim(),
                    },
                  },
                  "SMS settings saved"
                )
              }
              className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
            >
              Save SMS Settings
            </button>
          </div>

          <div className="space-y-3 max-w-2xl">
            <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 cursor-pointer">
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Accept Student Tutor Bookings
                </p>
                <p className="text-xs text-slate-500">
                  Pause or enable new submissions on /book
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.bookingsOpen}
                onChange={(e) =>
                  void patchAdmin(
                    { type: "settings", settings: { bookingsOpen: e.target.checked } },
                    "Booking availability updated"
                  )
                }
                className="w-5 h-5 accent-[#0052CC]"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 cursor-pointer">
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Accept Peer Tutor Applications
                </p>
                <p className="text-xs text-slate-500">
                  Pause or enable new applications on /apply
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.applicationsOpen}
                onChange={(e) =>
                  void patchAdmin(
                    { type: "settings", settings: { applicationsOpen: e.target.checked } },
                    "Tutor application status updated"
                  )
                }
                className="w-5 h-5 accent-[#0052CC]"
              />
            </label>

            <label className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 cursor-pointer">
              <div>
                <p className="font-bold text-sm text-slate-900">
                  Enable OpenMAIC AI Classroom
                </p>
                <p className="text-xs text-slate-500">
                  Toggle active availability flag for AI Classroom
                </p>
              </div>
              <input
                type="checkbox"
                checked={settings.aiClassroomEnabled}
                onChange={(e) =>
                  void patchAdmin(
                    { type: "settings", settings: { aiClassroomEnabled: e.target.checked } },
                    "AI Classroom flag updated"
                  )
                }
                className="w-5 h-5 accent-[#0052CC]"
              />
            </label>
          </div>
        </section>
      )}

      {/* Edit Quiz Modal */}
      {editingQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="elearn-gradient p-5 text-white flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Edit HTML Quiz</h3>
              <button
                type="button"
                onClick={() => setEditingQuiz(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveQuizEdit} className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Quiz Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingQuiz.title}
                    onChange={(e) =>
                      setEditingQuiz({ ...editingQuiz, title: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingQuiz.subject}
                    onChange={(e) =>
                      setEditingQuiz({ ...editingQuiz, subject: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={editingQuiz.subtitle}
                  onChange={(e) =>
                    setEditingQuiz({ ...editingQuiz, subtitle: e.target.value })
                  }
                  className="form-control"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Quiz HTML Source (re-sanitized on save)
                </label>
                <label className="px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-[#0047AB] text-xs font-bold hover:bg-blue-100 cursor-pointer">
                  <span>Replace from .html File</span>
                  <input
                    type="file"
                    accept=".html,.htm"
                    onChange={(e) => void handleQuizFileUpload(e, "edit")}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                rows={8}
                required
                value={editingQuiz.htmlContent}
                onChange={(e) =>
                  setEditingQuiz({ ...editingQuiz, htmlContent: e.target.value })
                }
                className="form-control font-mono text-xs"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingQuiz(null)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Save &amp; Re-Sanitize Quiz
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Tutor Modal */}
      {editingTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden max-h-[90vh] overflow-y-auto">
            <div className="elearn-gradient p-5 text-white flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Edit Tutor Profile</h3>
              <button
                type="button"
                onClick={() => setEditingTutor(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveTutorEdit} className="p-6 space-y-4">
              <div className="flex items-center gap-4 p-3 rounded-2xl bg-[#F5F7FB] border border-slate-200">
                <img
                  src={editingTutor.image}
                  alt={editingTutor.name}
                  className="w-16 h-16 rounded-2xl object-cover object-[50%_20%] border border-white shadow-xs shrink-0"
                />
                <div>
                  <p className="text-xs font-bold text-slate-800 mb-1">Profile Picture</p>
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border border-blue-200 text-[#0047AB] text-xs font-bold hover:bg-blue-50 cursor-pointer">
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEditTutorPhoto}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTutor.name}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, name: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Phone Number (for Booking SMS)
                  </label>
                  <input
                    type="tel"
                    value={editingTutor.phone || ""}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, phone: e.target.value })
                    }
                    placeholder="233551234567"
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Course *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTutor.course}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, course: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={editingTutor.category}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, category: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price
                  </label>
                  <input
                    type="text"
                    value={editingTutor.price}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, price: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Availability
                  </label>
                  <input
                    type="text"
                    value={editingTutor.availability}
                    onChange={(e) =>
                      setEditingTutor({ ...editingTutor, availability: e.target.value })
                    }
                    className="form-control"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Topics Covered (comma separated)
                </label>
                <input
                  type="text"
                  value={editHighlightsText}
                  onChange={(e) => setEditHighlightsText(e.target.value)}
                  className="form-control"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={editingTutor.bio}
                  onChange={(e) =>
                    setEditingTutor({ ...editingTutor, bio: e.target.value })
                  }
                  className="form-control"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingTutor(null)}
                  className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold cursor-pointer"
                >
                  Save Tutor Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {pendingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <TrashIcon />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Confirm Removal
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Are you sure you want to permanently remove the{" "}
                <strong>{pendingDelete.label}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
              >
                Yes, Remove
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
    </div>
  );
}
