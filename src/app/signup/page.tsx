"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ACADEMIC_LEVELS, FACULTY_NAMES, GENDERS, UMAT_FACULTIES } from "@/lib/umat-data";

function SignupInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [faculty, setFaculty] = useState(FACULTY_NAMES[0]);
  const [program, setProgram] = useState(UMAT_FACULTIES[FACULTY_NAMES[0]][0]);
  const [level, setLevel] = useState<string>(ACADEMIC_LEVELS[0]);
  const [gender, setGender] = useState<string>(GENDERS[0]);
  const [referredBy, setReferredBy] = useState(
    searchParams.get("ref") || searchParams.get("utm_source") || ""
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleFacultyChange = (nextFaculty: string) => {
    setFaculty(nextFaculty);
    const list = UMAT_FACULTIES[nextFaculty] || [];
    setProgram(list[0] || "");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          password,
          faculty,
          program,
          level,
          gender,
          referredBy,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data?.error || "Could not create account.");
        return;
      }
      const safeTarget = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/";
      router.push(safeTarget);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <div className="elearn-card overflow-hidden">
        <div className="elearn-gradient p-7 text-white text-center">
          <div className="w-12 h-12 rounded-2xl bg-white p-1.5 mx-auto mb-3 flex items-center justify-center">
            <img
              src="/images/Gemini_Generated_Image_t1u4lt1u4lt1u4lt-120x52.png"
              alt="ASKME"
              className="h-7 w-auto object-contain"
            />
          </div>
          <h1 className="text-2xl font-extrabold">Create Your ASKME Account</h1>
          <p className="text-xs text-sky-100 mt-1">
            Required for tutor bookings, practice quizzes &amp; the Gemini AI Classroom
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
              {error}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kwame Boateng"
                className="form-control"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Gender *
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="form-control"
              >
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@umat.edu.gh"
                className="form-control"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Phone / WhatsApp (for SMS) *
              </label>
              <div className="flex gap-2">
                <span className="px-3 py-3 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-700 flex items-center">
                  +233
                </span>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="55 123 4567"
                  className="form-control flex-1"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Faculty *
              </label>
              <select
                value={faculty}
                onChange={(e) => handleFacultyChange(e.target.value)}
                className="form-control"
              >
                {FACULTY_NAMES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Level *
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="form-control"
              >
                {ACADEMIC_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    Level {lv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Program / Department *
            </label>
            <select
              value={program}
              onChange={(e) => setProgram(e.target.value)}
              className="form-control"
            >
              {(UMAT_FACULTIES[faculty] || []).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Password (min. 8 characters) *
            </label>
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="form-control"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              Referral / Promo Code (Optional)
            </label>
            <input
              type="text"
              value={referredBy}
              onChange={(e) => setReferredBy(e.target.value)}
              placeholder="e.g. ASK-JEFF12 or whatsapp"
              className="form-control uppercase"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-full elearn-btn-gradient text-white text-sm font-bold shadow-sm cursor-pointer disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="text-center text-xs text-slate-500">
            Already have an account?{" "}
            <Link
              href={`/login${nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
              className="text-[#0052CC] font-bold hover:underline"
            >
              Log In
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-500">Loading...</div>}>
      <SignupInner />
    </Suspense>
  );
}
