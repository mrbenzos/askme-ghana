"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import RequireAuth from "../components/RequireAuth";

interface SandboxedQuiz {
  id: string;
  title: string;
  subject: string;
  subtitle: string;
  sandboxedDoc: string;
}

function QuizInner() {
  const searchParams = useSearchParams();
  const urlSubject = searchParams.get("subject") || "";

  const [quizzes, setQuizzes] = useState<SandboxedQuiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState(urlSubject || "All");
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/quizzes")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list: SandboxedQuiz[] = Array.isArray(data?.quizzes) ? data.quizzes : [];
        setQuizzes(list);
        if (urlSubject) {
          const match = list.find(
            (q) =>
              q.subject.toLowerCase().includes(urlSubject.toLowerCase()) ||
              urlSubject.toLowerCase().includes(q.subject.toLowerCase())
          );
          if (match) {
            setSelectedSubject(match.subject);
            setActiveId(match.id);
          } else if (list.length > 0) {
            setSelectedSubject("All");
            setActiveId(list[0].id);
          }
        } else if (list.length > 0) {
          setActiveId(list[0].id);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [urlSubject]);

  const subjects = ["All", ...Array.from(new Set(quizzes.map((q) => q.subject)))];
  const filteredQuizzes =
    selectedSubject === "All"
      ? quizzes
      : quizzes.filter((q) => q.subject.toLowerCase() === selectedSubject.toLowerCase());

  const activeQuiz = filteredQuizzes.find((q) => q.id === activeId) || filteredQuizzes[0] || null;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Header Banner */}
      <section className="elearn-gradient rounded-3xl p-6 sm:p-8 text-white shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            {urlSubject ? `${urlSubject} Quizzes` : "Course Practice Quizzes"}
          </h1>
          <p className="text-xs sm:text-sm text-sky-100 mt-1">
            Interactive course quizzes published by ASKME mentors.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={urlSubject ? `/ai-tutor?topic=${encodeURIComponent(urlSubject)}` : "/ai-tutor"}
            className="px-4 py-2 rounded-full bg-white text-[#0047AB] text-xs font-bold hover:bg-sky-50"
          >
            Study in AI Classroom
          </Link>
          <Link
            href={urlSubject ? `/book?course=${encodeURIComponent(urlSubject)}` : "/book"}
            className="px-4 py-2 rounded-full bg-white/15 border border-white/30 text-white text-xs font-bold hover:bg-white/25"
          >
            Book a Peer Tutor
          </Link>
        </div>
      </section>

      {loading ? (
        <div className="elearn-card p-12 text-center text-sm text-slate-500">
          Loading published quizzes...
        </div>
      ) : quizzes.length === 0 ? (
        <div className="elearn-card p-12 text-center space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            No Quizzes Published Yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Course-specific HTML quizzes uploaded by the ASKME team will appear
            here automatically. In the meantime, practice with the Gemini AI
            Classroom or book a UMaT peer tutor.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href={urlSubject ? `/ai-tutor?topic=${encodeURIComponent(urlSubject)}` : "/ai-tutor"}
              className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold"
            >
              Open AI Classroom
            </Link>
            <Link
              href="/book"
              className="px-6 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
            >
              Book a Peer Tutor
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Subject Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {subjects.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => {
                  setSelectedSubject(sub);
                  const nextList =
                    sub === "All"
                      ? quizzes
                      : quizzes.filter((q) => q.subject.toLowerCase() === sub.toLowerCase());
                  setActiveId(nextList[0]?.id || null);
                }}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                  selectedSubject === sub
                    ? "bg-[#0052CC] text-white shadow-sm"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-blue-50"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          {/* Quiz Selector Cards */}
          <div className="flex flex-wrap gap-2">
            {filteredQuizzes.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => setActiveId(q.id)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold border transition cursor-pointer ${
                  activeQuiz?.id === q.id
                    ? "bg-[#00AEEF] text-white border-[#00AEEF] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-sky-50"
                }`}
              >
                {q.title}
              </button>
            ))}
          </div>

          {/* Sandboxed Quiz Frame */}
          {activeQuiz && (
            <div className="elearn-card overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-[#F5F7FB]">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-[#0047AB] text-[11px] font-bold mb-1">
                    {activeQuiz.subject}
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {activeQuiz.title}
                  </h2>
                  {activeQuiz.subtitle && (
                    <p className="text-xs text-slate-500">{activeQuiz.subtitle}</p>
                  )}
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  CSP Sandboxed
                </span>
              </div>

              <iframe
                title={activeQuiz.title}
                sandbox="allow-scripts"
                srcDoc={activeQuiz.sandboxedDoc}
                className="w-full min-h-[640px] bg-white border-0"
              />
            </div>
          )}
        </>
      )}
    </main>
  );
}

export default function QuizPage() {
  return (
    <RequireAuth>
      <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">Loading quiz...</div>}>
        <QuizInner />
      </Suspense>
    </RequireAuth>
  );
}
