"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CampaignSpotlight from "./components/CampaignSpotlight";

const SUBJECT_CIRCLES = [
  { id: "Linear Algebra", short: "MATH 152", icon: "matrix", category: "ENG. MATH" },
  { id: "Calculus", short: "MATH 151", icon: "calc", category: "ENG. MATH" },
  { id: "Basic Mechanics", short: "MECH 151", icon: "mech", category: "ELECTRICAL" },
  { id: "Applied Electricity", short: "ELEC 152", icon: "elec", category: "ELECTRICAL" },
  { id: "Cloud Security & Architecture", short: "CLOUD", icon: "cloud", category: "COMPUTING" },
  { id: "Database Systems", short: "SQL / DB", icon: "db", category: "COMPUTING" },
  { id: "Web Programming", short: "FULL-STACK", icon: "code", category: "COMPUTING" },
  { id: "French & Language", short: "FRENCH", icon: "lang", category: "LANGUAGES" },
];

const CATEGORIES = ["ALL COURSES", "ENG. MATH", "COMPUTING", "ELECTRICAL", "LANGUAGES"];

const FEATURED_CLASSES = [
  {
    title: "Cloud Security & Architecture",
    category: "COMPUTING",
    tutor: "Michael Adabah Junior",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/abban.jpg",
    gradient: "from-[#0052CC] to-[#00AEEF]",
  },
  {
    title: "Database Systems & SQL",
    category: "COMPUTING",
    tutor: "Jonathan Yeboah",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/joeboy.jpg",
    gradient: "from-[#1D4ED8] to-[#38BDF8]",
  },
  {
    title: "Calculus & Derivations",
    category: "ENG. MATH",
    tutor: "Fredrick Ohemeng Cudjoe",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/cac.jpg",
    gradient: "from-[#0038A8] to-[#0099FF]",
  },
  {
    title: "Web Programming",
    category: "COMPUTING",
    tutor: "Jeff Gyamfi Boakye",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/jeff.jpg",
    gradient: "from-[#0066CC] to-[#00C6FF]",
  },
  {
    title: "French & Language",
    category: "LANGUAGES",
    tutor: "Kendra Akua Okata",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/kendra-300x300.jpeg",
    gradient: "from-[#0284C7] to-[#00B4DB]",
  },
  {
    title: "Data Communication & Networks",
    category: "ELECTRICAL",
    tutor: "Frederick Asare Nartey",
    hours: "GH₵30 / Session",
    rating: "5.0",
    image: "/images/nerd.jpg",
    gradient: "from-[#0047AB] to-[#38BDF8]",
  },
];

const TESTIMONIALS = [
  {
    name: "Godfred Ntiamoah",
    role: "UMaT Student",
    quote: "ASKME helped me turn my toughest engineering math topics into clear step-by-step wins before midsem.",
    image: "/images/penske.jpg",
  },
  {
    name: "Michael Adabah",
    role: "Cloud & Cyber Mentor",
    quote: "Teaching and learning with peers who actually took the exact same UMaT module makes every session practical.",
    image: "/images/abban.jpg",
  },
  {
    name: "Jonathan Yeboah",
    role: "Database Systems Mentor",
    quote: "Students grasp complex database normalization much faster when a classmate walks through past questions with them.",
    image: "/images/joeboy.jpg",
  },
  {
    name: "Fredrick Ohemeng Cudjoe",
    role: "Calculus Peer Mentor",
    quote: "Flexible scheduling around lectures plus interactive practice quizzes keeps everyone exam-ready.",
    image: "/images/cac.jpg",
  },
];

function SubjectIcon({ type, active }: { type: string; active: boolean }) {
  const color = active ? "text-white" : "text-[#0052CC]";
  if (type === "matrix" || type === "calc") {
    return (
      <svg className={`w-6 h-6 ${color}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
    );
  }
  if (type === "elec") {
    return (
      <svg className={`w-6 h-6 ${color}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    );
  }
  if (type === "mech") {
    return (
      <svg className={`w-6 h-6 ${color}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  return (
    <svg className={`w-6 h-6 ${color}`} fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
    </svg>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<string>("Linear Algebra");
  const [activeCategory, setActiveCategory] = useState<string>("ALL COURSES");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/ai-tutor?topic=${encodeURIComponent(searchQuery.trim())}`);
  };

  const filteredClasses =
    activeCategory === "ALL COURSES"
      ? FEATURED_CLASSES
      : FEATURED_CLASSES.filter((c) => c.category === activeCategory);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      <CampaignSpotlight />
      {/* Top Blue E-Learning Hero Shell (Screen 7 Inspired) */}
      <section className="elearn-gradient rounded-3xl p-6 sm:p-9 text-white shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-200">
                  ASKME E-Learning &middot; UMaT Campus
                </p>
                <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                  Learn Smart with Peer Tutors &amp; OpenMAIC AI
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-base text-sky-100 max-w-2xl">
              Search any engineering or science topic to start an interactive AI
              lesson, practice past-style quizzes, or book a vetted UMaT peer
              mentor.
            </p>

            {/* White App Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex items-center gap-2 bg-white rounded-2xl p-1.5 shadow-md max-w-xl"
            >
              <svg className="w-5 h-5 text-slate-400 ml-3 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Linear Algebra, Thevenin, SQL..."
                className="flex-1 px-2 py-2 text-sm text-slate-900 focus:outline-none"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl elearn-btn-gradient text-white text-xs sm:text-sm font-bold cursor-pointer shrink-0"
              >
                Ask AI
              </button>
            </form>
        </div>
      </section>

      {/* Choose Your Subject Circular Icon Grid (Screens 5 & 6 Inspired) */}
      <section className="elearn-card p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Choose Your Subject
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Tap a subject circle to launch an AI lesson, take a practice quiz, or book a peer tutor.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/ai-tutor?topic=${encodeURIComponent(selectedSubject)}`}
              className="px-4 py-2 rounded-full elearn-btn-gradient text-white text-xs font-bold shadow-xs"
            >
              AI Lesson: {selectedSubject}
            </Link>
            <Link
              href={`/quiz?subject=${encodeURIComponent(selectedSubject)}`}
              className="px-4 py-2 rounded-full bg-blue-50 text-[#0052CC] border border-blue-200 text-xs font-bold hover:bg-blue-100"
            >
              Practice {selectedSubject} Quiz
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-2.5 sm:gap-4">
          {SUBJECT_CIRCLES.map((sub) => {
            const active = selectedSubject === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubject(sub.id)}
                className="flex flex-col items-center text-center gap-1.5 sm:gap-2 group cursor-pointer"
              >
                <div
                  className={`w-12 h-12 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition shadow-sm border ${
                    active
                      ? "bg-[#0047AB] border-[#0047AB] shadow-blue-500/25 scale-105"
                      : "bg-white border-slate-200 group-hover:border-[#0052CC] group-hover:bg-blue-50/50"
                  }`}
                >
                  <SubjectIcon type={sub.icon} active={active} />
                </div>
                <div>
                  <p
                    className={`text-[11px] sm:text-xs font-bold leading-tight line-clamp-2 ${
                      active ? "text-[#0047AB]" : "text-slate-800"
                    }`}
                  >
                    {sub.id}
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-slate-400 font-semibold">
                    {sub.short}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Top Search / Category Filter & Featured Courses (Screen 7 Inspired) */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
              Featured Peer Tutors &amp; Masterclasses
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Vetted UMaT mentors ready for 1-on-1 campus or online sessions.
            </p>
          </div>
          <Link
            href="/tutors"
            className="text-xs sm:text-sm font-bold text-[#0052CC] hover:underline"
          >
            See all tutors &rsaquo;
          </Link>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                activeCategory === cat
                  ? "bg-[#0052CC] text-white shadow-xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-blue-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Cards Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredClasses.map((item) => (
            <div
              key={item.title}
              className="elearn-card overflow-hidden flex flex-col justify-between hover:shadow-lg transition"
            >
              <div>
                <div className="relative h-60 bg-slate-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.tutor}
                    className="w-full h-full object-cover object-[50%_20%]"
                  />
                  <div className={`absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-slate-950/75 to-transparent`} />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0047AB] text-[11px] font-bold shadow-xs">
                    {item.category}
                  </span>
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0047AB] text-white text-[11px] font-bold shadow-xs">
                    {item.hours}
                  </span>
                  <div className="absolute bottom-3 left-4 right-4 text-white flex items-center justify-between">
                    <p className="text-sm font-bold truncate">{item.tutor}</p>
                    <span className="text-xs font-bold text-amber-300 shrink-0">
                      {item.rating} ★
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <h3 className="text-base font-extrabold text-slate-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    1-on-1 &amp; Group Review &middot; UMaT Campus / Online
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 flex items-center gap-2">
                <Link
                  href="/tutors"
                  className="flex-1 text-center py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                >
                  About Tutor
                </Link>
                <Link
                  href={`/book?course=${encodeURIComponent(item.title)}&tutor=${encodeURIComponent(item.tutor)}`}
                  className="flex-1 text-center py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold transition"
                >
                  Book Session
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="elearn-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">
              Trusted by UMaT Students
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Real feedback from our Tarkwa campus peer-to-peer study network.
            </p>
          </div>
          <Link
            href="/pricing"
            className="px-4 py-2 rounded-full bg-blue-50 text-[#0047AB] text-xs font-bold hover:bg-blue-100"
          >
            Membership Plans (From GH₵30) &rarr;
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.name}
              className="p-4 rounded-2xl bg-[#F5F7FB] border border-slate-200/70 flex flex-col justify-between"
            >
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-2.5">
                <img
                  src={t.image}
                  alt={t.name}
                  className="w-9 h-9 rounded-full object-cover object-[50%_20%]"
                />
                <div>
                  <p className="text-xs font-bold text-slate-900">{t.name}</p>
                  <p className="text-[11px] text-slate-500">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
