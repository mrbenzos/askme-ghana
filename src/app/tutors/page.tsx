"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Tutor {
  id?: string;
  name: string;
  course: string;
  category: string;
  price: string;
  rating: string;
  bio: string;
  highlights: string[];
  availability: string;
  image: string;
}

const TUTORS: Tutor[] = [
  {
    name: "Michael Adabah Junior",
    course: "Cloud Security & Architecture",
    category: "Cloud & Cyber",
    price: "GH₵30",
    rating: "5.0",
    bio: "Proven expertise in configuring robust network boundaries, managing cloud-native security controls, and automating infrastructure deployment. Dedicated to turning complex security controls and threat models into clear exam-ready concepts.",
    highlights: ["Threat Modeling & Zero Trust", "Cloud Network Boundaries", "Cybersecurity Fundamentals"],
    availability: "Mon–Fri Afternoons & Weekends (UMaT Campus / Online)",
    image: "/images/abban.jpg",
  },
  {
    name: "Jonathan Yeboah",
    course: "Database Systems",
    category: "Databases",
    price: "GH₵30",
    rating: "5.0",
    bio: "A structured data enthusiast specializing in the design, implementation, and optimization of relational database management systems. Helps students bridge the gap between ER diagrams, normalization, SQL queries, and real-world apps.",
    highlights: ["ER Modeling & Normalization", "Complex SQL & Joins", "Transactions & Indexing"],
    availability: "Tue–Sat Evenings (Library / Study Rooms / Online)",
    image: "/images/joeboy.jpg",
  },
  {
    name: "Fredrick Ohemeng Cudjoe",
    course: "Calculus",
    category: "Eng. Math",
    price: "GH₵30",
    rating: "5.0",
    bio: "Offering simplified methods for complex problem-solving, calculus derivations, and engineering mathematics topics tailored directly to UMaT class syllabi and past midsem questions.",
    highlights: ["Limits & Continuity", "Derivatives & Applications", "Integration & Infinite Series"],
    availability: "Mon, Wed, Fri & Weekends (UMaT Main Campus)",
    image: "/images/cac.jpg",
  },
  {
    name: "Jeff Gyamfi Boakye",
    course: "Web Programming",
    category: "Software Dev",
    price: "GH₵30",
    rating: "5.0",
    bio: "Software developer and ASKME founder specializing in clean, modern, production-ready web platforms, frontend architectures, responsive design, and database-driven systems.",
    highlights: ["HTML, CSS & Modern JS", "React & Next.js Full-Stack", "Database-Backed Web Apps"],
    availability: "Flexible Campus & Virtual Slots",
    image: "/images/jeff.jpg",
  },
  {
    name: "Kendra Akua Okata",
    course: "French & Language",
    category: "Languages",
    price: "GH₵30",
    rating: "5.0",
    bio: "Interactive peer practice focusing on conversational vocabulary, grammar fundamentals (être/avoir, regular -er verbs, negation), and oral presentation prep for elective options.",
    highlights: ["Basic French 1 Grammar", "Oral Presentation Prep", "Vocabulary & Conjugation"],
    availability: "Tue, Thu & Saturday Mornings",
    image: "/images/kendra-300x300.jpeg",
  },
  {
    name: "Frederick Asare Nartey",
    course: "Data Communication & Networks",
    category: "Networking",
    price: "GH₵30",
    rating: "5.0",
    bio: "Providing guided review sessions on OSI/TCP-IP layers, access control lists, network mapping techniques, PAN/LAN/MAN/WAN architectures, and fundamental information security practices.",
    highlights: ["OSI & TCP/IP Models", "Subnetting & Routing", "Network Standards & ACLs"],
    availability: "Mon–Fri Evenings (UMaT / Google Meet)",
    image: "/images/nerd.jpg",
  },
];

export default function TutorsPage() {
  const [tutors, setTutors] = useState<Tutor[]>(TUTORS);
  const [selectedTutor, setSelectedTutor] = useState<Tutor | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("All");

  useEffect(() => {
    fetch("/api/tutors")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.tutors && Array.isArray(data.tutors)) {
          setTutors(data.tutors);
        }
      })
      .catch(() => {});
  }, []);

  const categories = ["All", ...Array.from(new Set(tutors.map((t) => t.category)))];
  const visibleTutors =
    categoryFilter === "All"
      ? tutors
      : tutors.filter((t) => t.category === categoryFilter);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Blue Gradient Banner */}
      <section className="elearn-gradient rounded-3xl p-7 sm:p-10 text-white shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-2">
            Meet Our Campus Tutors
          </h1>
          <p className="text-sky-100 text-sm sm:text-base">
            Explore tutor profiles, topics covered, and campus availability
            before booking your 1-on-1 study session.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/book"
            className="px-5 py-2.5 rounded-full bg-white text-[#0047AB] hover:bg-sky-50 text-sm font-bold shadow-sm transition"
          >
            Book a Peer Tutor
          </Link>
          <Link
            href="/apply"
            className="px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/30 text-sm font-bold transition"
          >
            Become a Tutor
          </Link>
        </div>
      </section>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
              categoryFilter === cat
                ? "bg-[#0052CC] text-white shadow-xs"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-blue-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tutors Grid (Social-Profile Inspired Cards) */}
      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTutors.map((tutor) => (
          <div
            key={tutor.name + tutor.course}
            className="elearn-card overflow-hidden flex flex-col justify-between hover:shadow-xl transition"
          >
            <div>
              {/* Portrait Header with Full Face Framing */}
              <div className="relative h-64 bg-slate-100 overflow-hidden">
                <img
                  src={tutor.image}
                  alt={tutor.name}
                  className="w-full h-full object-cover object-[50%_20%]"
                />
                <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/80 to-transparent" />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#0047AB] text-[11px] font-bold shadow-xs">
                  {tutor.category}
                </span>
                <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#0052CC] text-white text-[11px] font-bold">
                  {tutor.price}
                </span>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-base font-extrabold leading-tight">
                    {tutor.name}
                  </p>
                  <p className="text-xs text-sky-200 font-semibold">
                    {tutor.course}
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-500">
                    UMaT Peer Mentor
                  </span>
                  <span className="font-bold text-amber-500">
                    {tutor.rating} ★ Verified
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {tutor.bio}
                </p>
              </div>
            </div>

            <div className="px-5 pb-5 pt-2 flex items-center gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setSelectedTutor(tutor)}
                className="flex-1 py-2.5 rounded-full bg-blue-50 hover:bg-blue-100 text-[#0047AB] text-xs font-bold transition cursor-pointer"
              >
                Tutor Profile
              </button>
              <button
                type="button"
                onClick={() => setSelectedTutor(tutor)}
                className="flex-1 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold transition cursor-pointer"
              >
                Book Session
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Profile Modal (Screens 9 & 11 Inspired) */}
      {selectedTutor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            {/* Top Banner + Avatar */}
            <div className="elearn-gradient p-6 text-white relative">
              <button
                type="button"
                onClick={() => setSelectedTutor(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white font-bold cursor-pointer text-xs"
              >
                ✕
              </button>
              <div className="flex items-center gap-4">
                <img
                  src={selectedTutor.image}
                  alt={selectedTutor.name}
                  className="w-20 h-20 rounded-full object-cover object-[50%_20%] border-4 border-white shadow-md shrink-0"
                />
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-bold mb-1">
                    {selectedTutor.category}
                  </span>
                  <h3 className="text-xl font-extrabold">{selectedTutor.name}</h3>
                  <p className="text-xs text-sky-100 font-semibold">
                    {selectedTutor.course}
                  </p>
                </div>
              </div>
            </div>

            {/* Stats Row (Screen 11 Inspired) */}
            <div className="grid grid-cols-3 text-center py-4 border-b border-slate-100 bg-slate-50/60">
              <div>
                <p className="text-base font-extrabold text-slate-900">
                  {selectedTutor.rating} ★
                </p>
                <p className="text-[11px] text-slate-500">Student Rating</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-[#0052CC]">
                  {selectedTutor.price}
                </p>
                <p className="text-[11px] text-slate-500">Per Session</p>
              </div>
              <div>
                <p className="text-base font-extrabold text-slate-900">UMaT</p>
                <p className="text-[11px] text-slate-500">Tarkwa Campus</p>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  About Tutor
                </p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {selectedTutor.bio}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Topics Covered
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedTutor.highlights.map((h) => (
                    <span
                      key={h}
                      className="px-3 py-1 rounded-full bg-blue-50 text-[#0047AB] text-xs font-semibold"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F5F7FB] border border-slate-200/70 text-xs text-slate-600">
                <span className="font-bold text-slate-800">Availability:</span>{" "}
                {selectedTutor.availability}
              </div>

              {/* Quick Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <a
                  href={`https://wa.me/233538973984?text=${encodeURIComponent(
                    `Hi ASKME, I want to ask about ${selectedTutor.name} for ${selectedTutor.course}`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-full border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50"
                >
                  WhatsApp Inquiry
                </a>
                <Link
                  href={`/book?course=${encodeURIComponent(selectedTutor.course)}&tutor=${encodeURIComponent(selectedTutor.name)}`}
                  className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs sm:text-sm font-bold shadow-sm transition"
                >
                  Book Session with {selectedTutor.name.split(" ")[0]}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
