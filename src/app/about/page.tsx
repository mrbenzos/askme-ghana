import Link from "next/link";

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <section className="elearn-gradient text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">About Us</h1>
          <p className="text-sky-100 text-base sm:text-lg max-w-2xl mx-auto">
            Bridging the gap between academic challenges and collaborative
            student success right here on campus.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-2 items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 mb-2">
            What We&apos;re All About
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-4">
            Empowering Student Success
          </h2>
          <p className="text-slate-600 mb-4 leading-relaxed">
            ASKME is a student-driven peer tutoring platform designed to make
            university coursework less stressful. We connect students who need a
            clearer understanding of complex topics with brilliant peer mentors
            who have already aced those exact modules and are ready to share
            their knowledge.
          </p>
          <p className="text-slate-600 mb-6 leading-relaxed">
            We believe that the best way to master a subject is to learn it from
            someone who has recently walked in your shoes. Our network breaks
            down technical logic, exam formats, and assignment structures into
            practical, digestible peer-to-peer discussions.
          </p>
          <div className="flex items-center gap-4 pt-2 border-t border-slate-200">
            <div>
              <img
                src="/images/signature-free-img.png"
                alt="Jeff Gyamfi Boakye signature"
                className="h-10 mb-1 object-contain"
              />
              <p className="font-bold text-slate-900">Jeff Gyamfi Boakye</p>
              <p className="text-sm text-slate-500">Founder, ASKME</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100">
          <img
            src="/images/jeff.jpg"
            alt="Jeff Gyamfi Boakye - Founder of ASKME"
            className="w-full h-96 object-cover object-top"
          />
        </div>
      </section>

      <section className="bg-slate-50 py-14 px-4 border-t border-slate-200">
        <div className="max-w-5xl mx-auto">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-purple-800 mb-2">
              Our Vision &middot; Who We Are
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
              Collaboration is the fuel that allows common people to attain
              uncommon results.
            </h2>
            <p className="text-slate-600 leading-relaxed">
              ASKME started with a simple observation: university students often
              grasp challenging curriculum faster when it is explained by a
              peer. Our vision is to foster a campus culture where academic
              support is highly accessible, collaborative, and rewarding.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <div className="p-6 rounded-2xl bg-white border border-slate-200">
              <h3 className="font-bold text-lg text-purple-900 mb-2">
                Peer Mentors
              </h3>
              <p className="text-sm text-slate-600">
                Learn from high-performing students who possess a strong grasp
                of the curriculum and a passion for helping others.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-slate-200">
              <h3 className="font-bold text-lg text-blue-700 mb-2">
                Flexible Scheduling
              </h3>
              <p className="text-sm text-slate-600">
                Coordinate one-on-one reviews or group study meets that
                integrate seamlessly with your lecture timetable.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-slate-200">
              <h3 className="font-bold text-lg text-amber-700 mb-2">
                AI + Human Support
              </h3>
              <p className="text-sm text-slate-600">
                Practice 24/7 with our OpenMAIC AI Classroom and seamlessly book
                a UMaT peer tutor whenever you need human guidance.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/tutors"
              className="px-6 py-3 rounded-full elearn-btn-gradient text-white font-bold transition"
            >
              Meet Our Tutors
            </Link>
            <Link
              href="/ai-tutor"
              className="px-6 py-3 rounded-full bg-[#0047AB] hover:bg-[#0038A8] text-white font-bold transition"
            >
              Try AI Classroom
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
