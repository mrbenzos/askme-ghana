"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const PRIMARY_NAV = [
  { href: "/", label: "Discover" },
  { href: "/tutors", label: "Our Tutors" },
  { href: "/ai-tutor", label: "AI Class" },
  { href: "/quiz", label: "Quizzes" },
  { href: "/book", label: "Book" },
];

const ALL_NAV = [
  { href: "/", label: "Discover / Home" },
  { href: "/tutors", label: "Our Existing Tutors" },
  { href: "/ai-tutor", label: "OpenMAIC AI Classroom" },
  { href: "/quiz", label: "Practice Quizzes" },
  { href: "/book", label: "Book a Peer Tutor" },
  { href: "/apply", label: "Become a Tutor" },
  { href: "/about", label: "About Us & Founder" },
  { href: "/pricing", label: "Pricing & FAQ" },
  { href: "/contact", label: "Contact UMaT Team" },
];

export default function SidebarShell({ children }: { children: React.ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authUser, setAuthUser] = useState<{ name: string; role: string } | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.authenticated && data.user) {
          setAuthUser({ name: data.user.name, role: data.user.role });
        } else {
          setAuthUser(null);
        }
      })
      .catch(() => {});
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthUser(null);
    router.push("/");
    router.refresh();
  };

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex flex-col pb-28 md:pb-0">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
              className="p-2 rounded-xl border border-slate-200 hover:bg-blue-50 text-slate-700 cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <Link href="/" className="flex items-center gap-2.5">
              <img
                src="/images/askme-ghana-logo.png"
                alt="ASKME Ghana"
                className="h-9 w-9 rounded-xl object-cover shadow-xs"
              />
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900">
                ASKME
              </span>
            </Link>
          </div>

          {/* Desktop Nav Pills */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100/90 p-1 rounded-full border border-slate-200/70">
            {PRIMARY_NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-1.5 rounded-full text-sm font-semibold transition ${
                    active
                      ? "bg-[#0052CC] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#0047AB] hover:bg-white/80"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2">
            {authUser ? (
              <>
                <span className="hidden sm:inline-flex px-3 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-[#0047AB] border border-blue-200">
                  {authUser.name.split(" ")[0]} ({authUser.role})
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2 rounded-full text-xs font-bold border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="px-4 py-2 rounded-full text-xs font-bold border border-blue-200 text-[#0047AB] bg-blue-50 hover:bg-blue-100 transition"
                >
                  Log In
                </Link>
                <Link
                  href="/signup"
                  className="px-4 py-2 rounded-full text-xs font-bold elearn-btn-gradient text-white shadow-sm transition"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Slide-out Sidebar Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full shadow-2xl border-r border-slate-200 flex flex-col justify-between z-10 overflow-y-auto">
            <div>
              <div className="elearn-gradient p-5 text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0 shadow-xs">
                    <img
                      src="/images/askme-ghana-logo.png"
                      alt="ASKME Ghana"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold leading-tight">ASKME</p>
                    <p className="text-[11px] text-sky-100">UMaT E-Learning</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer text-xs"
                >
                  ✕
                </button>
              </div>

              <nav className="p-4 space-y-1">
                {ALL_NAV.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition ${
                        active
                          ? "bg-[#0052CC] text-white shadow-xs"
                          : "text-slate-700 hover:bg-blue-50 hover:text-[#0047AB]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="p-5 border-t border-slate-200 text-xs text-slate-500 space-y-1 bg-slate-50">
              <p className="font-bold text-slate-800">UMaT, Tarkwa, Ghana</p>
              <p>+233 538973984</p>
              <p>askmeghana111@gmail.com</p>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1">{children}</div>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col items-center text-center md:flex-row md:text-left justify-between gap-3 text-xs text-slate-500">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-x-2.5 gap-y-1">
            <span className="font-bold text-[#0047AB]">ASKME Ghana</span>
            <span>&middot;</span>
            <span>UMaT, Tarkwa, Ghana</span>
            <span className="hidden sm:inline">&middot;</span>
            <a href="tel:+233538973984" className="text-[#0052CC] font-semibold hover:underline">
              +233 538973984
            </a>
            <span className="hidden sm:inline">&middot;</span>
            <a href="mailto:askmeghana111@gmail.com" className="hover:underline">
              askmeghana111@gmail.com
            </a>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/about" className="hover:text-[#0047AB]">About</Link>
            <Link href="/pricing" className="hover:text-[#0047AB]">Pricing &amp; FAQ</Link>
            <Link href="/contact" className="hover:text-[#0047AB]">Contact</Link>
            <span>&copy; 2026 ASKME</span>
          </div>
        </div>
      </footer>

      {/* Mobile App Bottom Navigation Bar (Matching Reference UI) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 px-3 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] flex items-center justify-around shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
        <Link
          href="/"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            pathname === "/" ? "text-[#0052CC]" : "text-slate-400"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0h6" />
          </svg>
          <span>Discover</span>
        </Link>

        <Link
          href="/tutors"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            pathname === "/tutors" ? "text-[#0052CC]" : "text-slate-400"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422A12.083 12.083 0 0112 21a12.083 12.083 0 01-6.16-10.422L12 14z" />
          </svg>
          <span>Tutors</span>
        </Link>

        <Link
          href="/book"
          aria-label="Book a Tutor"
          className="-mt-6 w-12 h-12 rounded-full elearn-btn-gradient text-white flex items-center justify-center shadow-lg border-4 border-white text-xl font-bold"
        >
          +
        </Link>

        <Link
          href="/ai-tutor"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            pathname === "/ai-tutor" ? "text-[#0052CC]" : "text-slate-400"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>AI Class</span>
        </Link>

        <Link
          href="/quiz"
          className={`flex flex-col items-center gap-0.5 text-[11px] font-semibold ${
            pathname === "/quiz" ? "text-[#0052CC]" : "text-slate-400"
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <span>Quizzes</span>
        </Link>
      </nav>
    </div>
  );
}
