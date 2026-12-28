import Link from "next/link";

const PLANS = [
  {
    name: "Single Session",
    price: "GH₵30",
    period: "/Session",
    features: [
      "1-on-1 Targeted Review",
      "Course Logic Breakdown",
      "Exercise Files & Resources",
      "Full Semester Access",
      "Priority Booking",
    ],
    cta: "GET STARTED",
    highlighted: false,
  },
  {
    name: "Monthly",
    price: "GH₵ 100",
    period: "/Month",
    features: [
      "Unlimited Group Reviews",
      "Continuous Support Chat",
      "Exercise Files & Resources",
      "Access to Past Papers",
      "Priority 1-on-1 Sessions",
    ],
    cta: "JOIN PLAN",
    highlighted: true,
  },
  {
    name: "Extended",
    price: "GH₵ 150",
    period: "/Semester",
    features: [
      "All Group & 1-on-1 Reviews",
      "24/7 Study Network Access",
      "Exercise Files & Frameworks",
      "Priority Mentor Booking",
      "Exam & Midsem Prep Guides",
    ],
    cta: "JOIN PLAN",
    highlighted: false,
  },
];

const FAQS = [
  {
    q: "Who are the peer mentors on ASKME?",
    a: "Our peer mentors are high-performing students on campus who have already completed the specific course modules, demonstrated excellent academic understanding, and are vetted to ensure clear communication.",
  },
  {
    q: "How do I book and attend a review session?",
    a: "Once you select a plan or single session, you can browse available tutors for your subject and pick a time slot. Sessions can happen face-to-face at designated campus study areas or virtually via a shared link.",
  },
  {
    q: "Are the study sessions tailored to my specific curriculum?",
    a: "Yes! Unlike generic online videos, our tutors and AI Classroom focus directly on your UMaT course outlines, lecture slides, and past exam formats.",
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <section className="elearn-gradient text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">
            Pricing &amp; FAQ
          </h1>
          <p className="text-sky-100 text-base sm:text-lg max-w-2xl mx-auto">
            Clear, affordable options for campus study support, along with
            answers to everything you need to know about getting started.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 py-14">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-1">
            Become a Member!
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Membership Plans
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            Choose a flexible plan that matches your study targets for the
            semester—whether you need a quick review before a midsem or
            continuous help.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 border flex flex-col justify-between ${
                plan.highlighted
                  ? "border-purple-700 bg-purple-50/40 shadow-md"
                  : "border-slate-200 bg-white shadow-sm"
              }`}
            >
              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-3xl font-extrabold text-purple-900">
                    {plan.price}
                  </span>
                  <span className="text-sm text-slate-500">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8 text-sm text-slate-700">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <span className="text-amber-600 font-bold">+</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/book"
                className={`block w-full text-center py-3 rounded-full font-bold text-sm transition ${
                  plan.highlighted
                    ? "elearn-btn-gradient text-white shadow-sm"
                    : "bg-[#0047AB] hover:bg-[#0038A8] text-white"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-50 py-14 px-4 border-t border-slate-200">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-800 mb-1">
              Have Any Questions?
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
              FAQ&apos;s
            </h2>
            <p className="text-slate-600">
              Can&apos;t find what you&apos;re looking for? Reach out directly
              via our contact page or WhatsApp.
            </p>
          </div>
          <div className="space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="p-6 rounded-2xl bg-white border border-slate-200"
              >
                <h3 className="font-bold text-slate-900 mb-2">{item.q}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
