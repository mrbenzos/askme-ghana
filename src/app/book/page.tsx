"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import RequireAuth from "../components/RequireAuth";

const STEPS = [
  "Student Details",
  "Choose Course",
  "Session Location",
  "Confirm Booking",
];

const QUICK_COURSES = [
  "Linear Algebra",
  "Basic Mechanics",
  "Applied Electricity",
  "Calculus",
  "Database Systems",
  "Cloud Security",
  "Web Programming",
  "Data Communication",
];

function BookWizardInner() {
  const searchParams = useSearchParams();
  const initialCourse = searchParams.get("course") || "";
  const initialTutor = searchParams.get("tutor") || "";

  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [course, setCourse] = useState(initialCourse);
  const [preferredTutor, setPreferredTutor] = useState(initialTutor);
  const [difficulty, setDifficulty] = useState("");
  const [location, setLocation] = useState("UMaT Main Library");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const nextStep = () => {
    setError("");
    if (step === 0) {
      if (!fullName.trim()) return setError("Please enter your full name.");
      if (phone.trim().length < 7)
        return setError("Please enter a valid Ghana phone/WhatsApp number.");
    }
    if (step === 1) {
      if (!course.trim())
        return setError("Please select or enter your bottleneck course.");
      if (!difficulty.trim())
        return setError("Please describe the topics you find challenging.");
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          phone,
          course,
          preferredTutor,
          details: difficulty,
          location,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || "Failed to submit booking request.");
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit right now. Please try WhatsApp +233 538973984."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="elearn-card overflow-hidden grid md:grid-cols-12 min-h-[540px]">
        {/* Left Deep-Blue Onboarding Panel (Screens 2-4 Inspired) */}
        <aside className="md:col-span-4 elearn-gradient text-white p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center">
                <img
                  src="/images/Gemini_Generated_Image_t1u4lt1u4lt1u4lt-120x52.png"
                  alt="ASKME"
                  className="h-7 w-auto object-contain"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-200">
                  E-Learning
                </p>
                <h1 className="text-lg font-extrabold">Book a Peer Tutor</h1>
              </div>
            </div>

            <ol className="space-y-5">
              {STEPS.map((label, idx) => {
                const done = submitted || idx < step;
                const active = !submitted && idx === step;
                return (
                  <li key={label} className="flex items-center gap-3.5">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition ${
                        done
                          ? "bg-[#00C6FF] text-slate-950"
                          : active
                          ? "bg-white text-[#0047AB] shadow-sm"
                          : "bg-white/15 border border-white/30 text-sky-100"
                      }`}
                    >
                      {done ? "✓" : idx + 1}
                    </span>
                    <span
                      className={`text-sm ${
                        active || done ? "font-bold text-white" : "text-sky-200/80"
                      }`}
                    >
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className="pt-8 text-xs text-sky-100 space-y-1">
            <p className="font-bold text-white">UMaT Peer Study Network</p>
            <p>
              Urgent? WhatsApp{" "}
              <a
                href="https://wa.me/233538973984"
                className="underline font-bold text-white"
              >
                +233 538973984
              </a>
            </p>
          </div>
        </aside>

        {/* Right Crisp White Step Panel (Screens 5-6 Inspired) */}
        <div className="md:col-span-8 p-7 sm:p-10 flex flex-col justify-between bg-white">
          {submitted ? (
            <div className="my-auto space-y-4 text-center py-8">
              <div className="w-16 h-16 rounded-full bg-sky-100 text-[#0052CC] flex items-center justify-center text-2xl font-extrabold mx-auto">
                ✓
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900">
                Booking Request Received!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                We&apos;ve logged your request for{" "}
                <span className="font-bold text-[#0047AB]">{course}</span>. Our
                UMaT coordinator will contact you on{" "}
                <span className="font-bold">{phone}</span> shortly.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <Link
                  href={`/ai-tutor?topic=${encodeURIComponent(course)}`}
                  className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-sm font-bold"
                >
                  Practice in AI Classroom
                </Link>
                <Link
                  href="/"
                  className="px-6 py-2.5 rounded-full border border-slate-200 text-slate-700 text-sm font-bold hover:bg-slate-50"
                >
                  Back to Home
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
              <div className="space-y-6">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
                    {error}
                  </div>
                )}

                {step === 0 && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0052CC]">
                        Step 1 of 4
                      </p>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Your Student Details
                      </h2>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Kwame Boateng"
                        className="form-control"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Phone / WhatsApp Number
                      </label>
                      <div className="flex gap-2">
                        <span className="px-4 py-3 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-700 flex items-center">
                          GH +233
                        </span>
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="55 123 4567"
                          className="form-control flex-1"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0052CC]">
                        Step 2 of 4
                      </p>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Choose Your Subject
                      </h2>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {QUICK_COURSES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCourse(c)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                            course === c
                              ? "bg-[#0047AB] text-white shadow-xs"
                              : "bg-blue-50 text-[#0047AB] hover:bg-blue-100"
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Specific Bottleneck Course
                      </label>
                      <input
                        type="text"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                        placeholder="e.g. Linear Algebra, Applied Electricity..."
                        className="form-control"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Topic Difficulty Details
                      </label>
                      <textarea
                        rows={3}
                        value={difficulty}
                        onChange={(e) => setDifficulty(e.target.value)}
                        placeholder="Briefly describe the exact concepts or past questions you need help with..."
                        className="form-control"
                      />
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0052CC]">
                        Step 3 of 4
                      </p>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Session Preferences
                      </h2>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Preferred Session Location
                      </label>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="form-control"
                      >
                        <option value="UMaT Main Library">UMaT Main Library</option>
                        <option value="Engineering Auditorium Study Area">
                          Engineering Auditorium Study Area
                        </option>
                        <option value="Virtual (Google Meet / Zoom)">
                          Virtual (Google Meet / Zoom)
                        </option>
                        <option value="Hostel / Off-Campus Study Group">
                          Hostel / Off-Campus Study Group
                        </option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Preferred Peer Tutor (Optional)
                      </label>
                      <input
                        type="text"
                        value={preferredTutor}
                        onChange={(e) => setPreferredTutor(e.target.value)}
                        placeholder="Leave blank for fastest UMaT tutor match"
                        className="form-control"
                      />
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#0052CC]">
                        Step 4 of 4
                      </p>
                      <h2 className="text-2xl font-extrabold text-slate-900">
                        Review Your Booking
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#F5F7FB] border border-slate-200 p-5 space-y-2.5 text-sm">
                      <p>
                        <span className="text-slate-500">Student:</span>{" "}
                        <strong className="text-slate-900">{fullName}</strong> ({phone})
                      </p>
                      <p>
                        <span className="text-slate-500">Course:</span>{" "}
                        <strong className="text-[#0047AB]">{course}</strong>
                      </p>
                      {preferredTutor && (
                        <p>
                          <span className="text-slate-500">Tutor:</span>{" "}
                          <strong className="text-slate-900">{preferredTutor}</strong>
                        </p>
                      )}
                      <p>
                        <span className="text-slate-500">Location:</span>{" "}
                        <strong className="text-slate-900">{location}</strong>
                      </p>
                      <p>
                        <span className="text-slate-500">Topics:</span>{" "}
                        <span className="text-slate-800">{difficulty}</span>
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-8 mt-6 border-t border-slate-100">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep((s) => s - 1)}
                    className="px-5 py-2.5 rounded-full border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
                  >
                    Back
                  </button>
                ) : (
                  <Link href="/" className="text-xs font-bold text-slate-500 hover:underline">
                    Cancel
                  </Link>
                )}

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={nextStep}
                    className="px-8 py-3 rounded-full elearn-btn-gradient text-white text-sm font-bold shadow-sm transition cursor-pointer"
                  >
                    NEXT
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-8 py-3 rounded-full elearn-btn-gradient text-white text-sm font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "CONFIRM BOOKING"}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}

export default function BookPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading booking form...</div>}>
        <BookWizardInner />
      </Suspense>
    </RequireAuth>
  );
}
