"use client";

import { useEffect, useState } from "react";
import type { CampaignSpotlight as CampaignSpotlightData } from "@/lib/store";

function toEmbedUrl(url: string): { type: "youtube" | "mp4" | "link"; src: string } | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/\.(mp4|webm|ogg)(\?|$)/i.test(trimmed) || trimmed.startsWith("data:video/")) {
    return { type: "mp4", src: trimmed };
  }
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return { type: "youtube", src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }
  return { type: "link", src: trimmed };
}

export default function CampaignSpotlight() {
  const [spotlight, setSpotlight] = useState<CampaignSpotlightData | null>(null);

  useEffect(() => {
    fetch("/api/tutors")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const sp = d?.settings?.campaignSpotlight;
        if (sp?.enabled) {
          setSpotlight(sp);
        }
      })
      .catch(() => {});
  }, []);

  if (!spotlight || !spotlight.enabled) return null;
  if (!spotlight.title && !spotlight.flyerImage && !spotlight.videoUrl) return null;

  const videoInfo = toEmbedUrl(spotlight.videoUrl || "");

  return (
    <section className="elearn-card overflow-hidden border border-blue-200 bg-white shadow-md">
      <div className="bg-gradient-to-r from-[#0022FF] to-[#00AEEF] px-6 py-3 flex items-center justify-between text-white">
        <span className="text-xs font-extrabold uppercase tracking-wider">
          {spotlight.badge || "Campus Spotlight"}
        </span>
        <span className="text-[11px] font-bold text-white/85">
          ASKME Official Update
        </span>
      </div>

      <div className="p-6 grid gap-6 md:grid-cols-2 items-center">
        {spotlight.flyerImage && (
          <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50">
            <img
              src={spotlight.flyerImage}
              alt={spotlight.title || "Campaign Flyer"}
              className="w-full max-h-[380px] object-contain mx-auto"
            />
          </div>
        )}

        <div className={`space-y-4 ${!spotlight.flyerImage ? "md:col-span-2" : ""}`}>
          {spotlight.title && (
            <h2 className="text-2xl font-extrabold text-slate-900">
              {spotlight.title}
            </h2>
          )}
          {spotlight.message && (
            <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
              {spotlight.message}
            </p>
          )}

          {videoInfo?.type === "youtube" && (
            <div className="aspect-video rounded-2xl overflow-hidden border border-slate-200 bg-black">
              <iframe
                src={videoInfo.src}
                title={spotlight.title || "Campaign Video"}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}

          {videoInfo?.type === "mp4" && (
            <video
              src={videoInfo.src}
              controls
              className="w-full max-h-72 rounded-2xl border border-slate-200 bg-black"
            />
          )}

          <div className="flex flex-wrap gap-3 pt-1">
            {videoInfo?.type === "link" && (
              <a
                href={videoInfo.src}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
              >
                Watch Campaign Video &rarr;
              </a>
            )}
            {spotlight.ctaLabel && spotlight.ctaUrl && (
              <a
                href={spotlight.ctaUrl}
                target={spotlight.ctaUrl.startsWith("http") ? "_blank" : undefined}
                rel={spotlight.ctaUrl.startsWith("http") ? "noopener noreferrer" : undefined}
                className="px-6 py-2.5 rounded-full elearn-btn-gradient text-white text-xs font-bold shadow-sm"
              >
                {spotlight.ctaLabel}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
