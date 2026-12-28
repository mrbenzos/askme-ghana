"use client";

import { useState } from "react";
import Link from "next/link";

const STEPS = [
  "Personal & Photo",
  "Course & Grade",
  "Hours & Rate",
  "Submit Application",
];

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxDim = 360;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas unavailable."));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ApplyPage() {
  const [step, setStep] = useState(0);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState("");
  const [photoName, setPhotoName] = useState("");
  const [expertise, setExpertise] = useState("");
  const [grade, setGrade] = useState("A");
  const [hours, setHours] = useState("");
  const [rate, setRate] = useState("30");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setPhoto(compressed);
      setPhotoName(file.name);
    } catch {
      setError("Could not process that image. Please choose another photo.");
    }
  };

  const nextStep = () => {
    setError("");
    if (step === 0) {
      if (!fullName.trim()) return setError("Please enter your full name.");
      if (phone.trim().length < 7)
        return setError("Please enter a valid contact phone number.");
      if (!photo)
        return setError("Please upload a profile picture so students & admins can verify you.");
    }
    if (step === 1) {
      if (!expertise.trim())
        return setError("Please enter your course expertise.");
    }
    if (step === 2) {
      if (!hours.trim() || Number(hours) <= 0)
        return setError("Please enter available hours per week.");
      if (!rate.trim() || Number(rate) <= 0)
        return setError("Please enter your desired hourly rate in GHS.");
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          phone,
          photo,
          expertise,
          grade,
          hours,
          rate,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.message || "Submission failed");
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not submit application right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="elearn-card overflow-hidden grid md:grid-cols-12 min-h-[560px]">
        {/* Left Deep-Blue Onboarding Panel */}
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
                <h1 className="text-lg font-extrabold">Become a Campus Guru</h1>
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

          <p className="text-xs text-sky-100 pt-8">
            Earn while helping UMaT peers excel in engineering &amp; science.
          </p>
        </aside>

        {/* Right Crisp White Step Panel */}
        <div className="md:col-span-8 p-7 sm:p-10 flex flex-col justify-between bg-white">
          {submitted ? (
            <div className="my-auto space-y-4 text-center py-8">
              {photo ? (
                <img
                  src={photo}
                  alt={fullName}
                  className="w-20 h-20 rounded-full object-cover object-[50%_20%] border-4 border-sky-100 mx-auto shadow-sm"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-sky-100 text-[#0052CC] flex items-center justify-center text-2xl font-extrabold mx-auto">
                  ✓
                </div>
              )}
              <h2 className="text-2xl font-extrabold text-slate-900">
                Tutor Application Submitted!
              </h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Thank you, <span className="font-bold">{fullName}</span>. Our
                UMaT academic review team will review your profile and contact you on{" "}
                <span className="font-bold">{phone}</span>.
              </p>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <Link
                  href="/tutors"
                  className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-sm font-bold"
                >
                  View Existing Tutors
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
              <div className="space-y-5">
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
                        Your Personal Details &amp; Photo
                      </h2>
                    </div>

                    {/* Profile Picture Upload */}
                    <div className="p-4 rounded-2xl bg-[#F5F7FB] border border-dashed border-blue-200 flex flex-col sm:flex-row items-center gap-4">
                      <div className="w-20 h-20 rounded-full bg-white border-2 border-blue-200 overflow-hidden flex items-center justify-center shrink-0">
                        {photo ? (
                          <img
                            src={photo}
                            alt="Profile preview"
                            className="w-full h-full object-cover object-[50%_20%]"
                          />
                        ) : (
                          <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                        )}
                      </div>
                      <div className="flex-1 text-center sm:text-left">
                        <label className="block text-xs font-bold text-slate-800 mb-1">
                          Profile Picture (Required)
                        </label>
                        <p className="text-[11px] text-slate-500 mb-2">
                          Clear portrait photo. Shown to admins and students once approved.
                        </p>
                        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-blue-200 text-[#0047AB] text-xs font-bold hover:bg-blue-50 cursor-pointer transition">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                          </svg>
                          <span>{photoName ? `Change (${photoName})` : "Upload Profile Photo"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoChange}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Abena Mensah"
                        className="form-control"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Contact Number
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
                        Academic Expertise
                      </h2>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Course Expertise
                      </label>
                      <input
                        type="text"
                        value={expertise}
                        onChange={(e) => setExpertise(e.target.value)}
                        placeholder="e.g. Applied Electricity, Linear Algebra, Python OOP"
                        className="form-control"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Letter Grade Achieved
                      </label>
                      <select
                        value={grade}
                        onChange={(e) => setGrade(e.target.value)}
                        className="form-control"
                      >
                        <option value="A+">A+ (Distinction)</option>
                        <option value="A">A (Excellent)</option>
                        <option value="B+">B+ (Very Good)</option>
                        <option value="B">B (Good)</option>
                      </select>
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
                        Schedule &amp; Rate
                      </h2>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Available Hours per Week
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={hours}
                        onChange={(e) => setHours(e.target.value)}
                        placeholder="e.g. 6"
                        className="form-control"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Desired Hourly Rate (GHS)
                      </label>
                      <input
                        type="number"
                        min={10}
                        value={rate}
                        onChange={(e) => setRate(e.target.value)}
                        placeholder="e.g. 30"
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
                        Review Application
                      </h2>
                    </div>
                    <div className="rounded-2xl bg-[#F5F7FB] border border-slate-200 p-5 flex items-center gap-4 text-sm">
                      {photo && (
                        <img
                          src={photo}
                          alt={fullName}
                          className="w-16 h-16 rounded-full object-cover object-[50%_20%] border-2 border-white shadow-xs shrink-0"
                        />
                      )}
                      <div className="space-y-1.5">
                        <p>
                          <span className="text-slate-500">Applicant:</span>{" "}
                          <strong className="text-slate-900">{fullName}</strong> ({phone})
                        </p>
                        <p>
                          <span className="text-slate-500">Course:</span>{" "}
                          <strong className="text-[#0047AB]">{expertise}</strong> (Grade: {grade})
                        </p>
                        <p>
                          <span className="text-slate-500">Schedule:</span>{" "}
                          <strong className="text-slate-900">{hours} hrs/week</strong> at{" "}
                          <strong className="text-slate-900">GH₵{rate}/hr</strong>
                        </p>
                      </div>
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
                    {submitting ? "Submitting..." : "SUBMIT APPLICATION"}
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
