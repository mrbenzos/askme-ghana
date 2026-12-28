"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import RequireAuth from "../components/RequireAuth";
import CampaignSpotlight from "../components/CampaignSpotlight";
import type { SharedLessonRecord } from "@/lib/store";

const PRESET_COURSES = [
  {
    id: "linear-algebra",
    code: "MATH 152 / 154",
    title: "Linear Algebra",
    topics: "Eigenvalues, Matrix Inversion, Vector Spaces, Determinants",
    badge: "Eng. Math",
  },
  {
    id: "basic-mechanics",
    code: "MECH 151",
    title: "Basic Mechanics",
    topics: "Free Body Diagrams, Equilibrium, Friction, Moments & Couples",
    badge: "Mechanics",
  },
  {
    id: "applied-electricity",
    code: "ELEC 152",
    title: "Applied Electricity",
    topics: "Kirchhoff's Laws, Thevenin & Norton, AC Circuits, Phasors",
    badge: "Electrical",
  },
];

function AiTutorInner() {
  const searchParams = useSearchParams();
  const [customTopic, setCustomTopic] = useState(searchParams.get("topic") || "");
  const [sharedLessons, setSharedLessons] = useState<SharedLessonRecord[]>([]);
  const [studentName, setStudentName] = useState("");
  const [quotaInfo, setQuotaInfo] = useState<{
    plan: string;
    usedToday: number;
    dailyLimit: number | null;
    remainingToday: number | null;
  } | null>(null);
  const [referralCode, setReferralCode] = useState("");
  const [referralCount, setReferralCount] = useState(0);
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.authenticated && d.user) {
          setStudentName(d.user.name || "");
          setReferralCode(d.user.referralCode || "");
          setReferralCount(d.user.referralCount ?? 0);
          setQuotaInfo({
            plan: d.user.plan || "free",
            usedToday: d.user.usedToday ?? 0,
            dailyLimit: d.user.dailyLimit ?? 2,
            remainingToday: d.user.remainingToday ?? 2,
          });
        }
      })
      .catch(() => {});

    fetch("/api/tutors")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.sharedLessons && Array.isArray(d.sharedLessons)) {
          setSharedLessons(d.sharedLessons);
        }
      })
      .catch(() => {});
  }, []);

  const launchClassroom = (topic: string) => {
    const encoded = encodeURIComponent(topic.trim());
    window.location.href = `/ai-classroom${encoded ? `?topic=${encoded}` : ""}`;
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Top Blue E-Learning AI Launcher */}
      <section className="elearn-gradient rounded-3xl p-7 sm:p-10 text-white shadow-lg">
        <div className="max-w-3xl">
          {quotaInfo && (
            <div className="mb-3 inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-white text-[#0047AB]">
              <span>
                {quotaInfo.plan === "paid" ? "Paid Plan" : "Free Plan"}:{" "}
                {quotaInfo.dailyLimit === null
                  ? "Unlimited AI Lessons"
                  : `${quotaInfo.remainingToday} / ${quotaInfo.dailyLimit} AI lessons left today`}
              </span>
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            {studentName ? `Hi ${studentName.split(" ")[0]}, Study with Your AI Classroom` : "Study with Your AI Classroom"}
          </h1>
          <p className="text-sky-100 text-sm sm:text-base mb-6">
            Follow our shared UMaT learning path below (0 extra tokens) or enter
            a custom topic to generate a new interactive lesson with slides &amp;
            whiteboard explanations.
          </p>

          <div className="flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-2xl shadow-lg">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Solve 3x3 eigenvalues or Thevenin equivalent circuit..."
              className="flex-1 px-4 py-2.5 rounded-xl text-sm text-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => launchClassroom(customTopic)}
              className="px-6 py-2.5 rounded-xl font-bold text-sm text-white elearn-btn-gradient transition cursor-pointer shrink-0"
            >
              Launch AI Classroom +
            </button>
          </div>
        </div>
      </section>

      <CampaignSpotlight />

      {/* Referral Invite Banner */}
      {referralCode && (
        <section className="elearn-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-blue-100 bg-blue-50/40">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-[#0022FF] text-white">
                Invite Classmates
              </span>
              <span className="text-xs font-bold text-slate-600">
                Your Code: <strong className="font-mono text-[#0047AB]">{referralCode}</strong>
              </span>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                {referralCount} {referralCount === 1 ? "friend" : "friends"} joined
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1.5">
              Share your personal ASKME invite link with coursemates so they can access free AI lessons &amp; quizzes.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              const url = `${window.location.origin}/signup?ref=${encodeURIComponent(referralCode)}`;
              void navigator.clipboard.writeText(url);
              setCopiedRef(true);
              setTimeout(() => setCopiedRef(false), 2500);
            }}
            className="px-5 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            {copiedRef ? "Invite Link Copied!" : "Copy Invite Link"}
          </button>
        </section>
      )}

      {/* Shared UMaT Learning Path (Token-Saving Pre-Generated Lessons) */}
      {sharedLessons.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Shared UMaT Learning Path
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Pre-generated lessons curated by ASKME mentors — opens instantly without regenerating.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
              Instant Access
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sharedLessons.map((lesson) => (
              <div
                key={lesson.id}
                className="elearn-card p-6 flex flex-col justify-between border-2 border-blue-100"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0047AB] mb-3">
                    {lesson.course}
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900 mb-1.5">
                    {lesson.title}
                  </h3>
                  <p className="text-xs text-slate-500 mb-5">
                    {lesson.description || "Shared UMaT classroom path."}
                  </p>
                </div>
                <a
                  href={lesson.classroomUrl}
                  className="w-full py-2.5 px-4 rounded-full text-sm font-bold text-white elearn-btn-gradient transition text-center block"
                >
                  Continue Shared Lesson ↗
                </a>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Core UMaT Bottleneck Courses */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            Core UMaT Bottleneck Courses
          </h2>
          <Link href="/quiz" className="text-xs font-bold text-[#0052CC] hover:underline">
            Take Practice Quiz &rarr;
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {PRESET_COURSES.map((course) => (
            <div
              key={course.id}
              className="elearn-card p-6 hover:shadow-lg transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-[#0047AB]">
                    {course.badge}
                  </span>
                  <span className="text-xs font-bold text-slate-400">
                    {course.code}
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                  {course.title}
                </h3>
                <p className="text-sm text-slate-500 mb-6">{course.topics}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  launchClassroom(`${course.title}: ${course.topics}`)
                }
                className="w-full py-2.5 px-4 rounded-full text-sm font-bold text-white elearn-btn-gradient transition cursor-pointer flex items-center justify-center gap-2"
              >
                Open AI Lesson <span>↗</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Gemini-Only Model Status */}
      <section className="elearn-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-extrabold text-slate-900">
              AI Engine: Google Gemini
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
              Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500">
            Default: <span className="font-mono">gemini-3.5-flash-lite</span> (fallback: <span className="font-mono">gemini-3.6-flash</span>). Your student profile name is automatically synced into the classroom chat.
          </p>
        </div>
        <button
          type="button"
          onClick={() => launchClassroom("")}
          className="px-5 py-2.5 rounded-full bg-blue-50 text-[#0047AB] border border-blue-200 text-xs font-bold hover:bg-blue-100 cursor-pointer shrink-0"
        >
          Open Classroom &rarr;
        </button>
      </section>

      {/* Human Tutor Handoff */}
      <section className="elearn-card p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900">
            Still stuck after the AI lesson?
          </h3>
          <p className="text-sm text-slate-500">
            Book a 1-on-1 session with a vetted UMaT peer tutor starting at GH₵30.
          </p>
        </div>
        <Link
          href="/book"
          className="px-6 py-2.5 rounded-full font-bold text-sm text-white bg-amber-500 hover:bg-amber-600 transition whitespace-nowrap"
        >
          Book a Peer Tutor
        </Link>
      </section>
    </main>
  );
}

export default function AiTutorPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading AI Classroom...</div>}>
        <AiTutorInner />
      </Suspense>
    </RequireAuth>
  );
}
