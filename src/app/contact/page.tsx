"use client";

import { useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, contact, message }),
      });
      if (!res.ok) throw new Error("Failed");
      setSent(true);
    } catch {
      setError("Failed to send message. Try WhatsApp +233 538973984.");
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F5F7FB] text-slate-900">
      <section className="elearn-gradient text-white py-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-extrabold mb-4">Get in Touch</h1>
          <p className="text-sky-100 text-base sm:text-lg max-w-2xl mx-auto">
            Have questions about finding a tutor, joining our study networks, or
            registering as a peer mentor? Reach out to us anytime.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Contact Us</h2>
          <p className="text-slate-600 mb-6 leading-relaxed">
            We are here to support your academic journey. Whether you&apos;re a
            student looking for clarity on difficult course modules or a
            high-performing student ready to lead reviews, drop us a line or
            visit us on campus.
          </p>

          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-semibold text-purple-900">Campus Address</p>
              <p className="text-slate-700">UMaT, Tarkwa, Ghana</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-semibold text-purple-900">Phone &amp; WhatsApp</p>
              <p className="text-slate-700">+233 (0) 209 712 907 / +233 538973984</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <p className="font-semibold text-purple-900">Email</p>
              <p className="text-slate-700">
                jeffgyamfiboakye@gmail.com &middot; askmeghana111@gmail.com
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-2">
            Have Questions?
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Fill out the short form below, and our campus team will get back to
            you within 24 hours.
          </p>

          {sent ? (
            <div className="p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-medium">
              Message received! Our UMaT campus team will reach out shortly.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-700"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email or Phone
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-700"
                  placeholder="you@example.com or +233..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-700"
                  placeholder="How can we help?"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="w-full py-3 rounded-full elearn-btn-gradient text-white font-bold transition cursor-pointer disabled:opacity-60"
              >
                {sending ? "Sending..." : "Send Message"}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
