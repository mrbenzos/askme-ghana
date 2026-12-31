"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    if (typeof window !== "undefined") {
      try {
        if (localStorage.getItem("askme_pwa_dismissed") === "1") {
          setDismissed(true);
          return;
        }
      } catch {
        // ignore storage restrictions
      }

      const ua = navigator.userAgent.toLowerCase();
      const isIos = /iphone|ipad|ipod/.test(ua);
      const isStandalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
      if (isIos && !isStandalone) {
        setShowIosGuide(true);
      }
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (dismissed || (!deferredPrompt && !showIosGuide)) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem("askme_pwa_dismissed", "1");
    } catch {
      // ignore
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-5 left-4 right-4 sm:left-auto sm:right-4 z-40 sm:max-w-xs bg-[#0022CC] text-white rounded-2xl p-3.5 shadow-xl border border-white/20 flex items-center gap-3">
      <img
        src="/icons/icon-192.png"
        alt="ASKME Ghana"
        className="w-10 h-10 rounded-xl shrink-0 border border-white/25"
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-extrabold truncate">
          {showIosGuide ? "Install ASKME on iPhone" : "Install ASKME App"}
        </p>
        <p className="text-[11px] text-sky-100 leading-snug">
          {showIosGuide
            ? "Tap Share (↑) below, then Add to Home Screen."
            : "Add to your home screen"}
        </p>
      </div>
      {deferredPrompt && (
        <button
          type="button"
          onClick={() => void handleInstall()}
          className="px-3 py-1.5 rounded-full bg-white text-[#0022CC] text-xs font-extrabold shrink-0 cursor-pointer"
        >
          Install
        </button>
      )}
      <button
        type="button"
        onClick={dismiss}
        aria-label="Dismiss install prompt"
        className="text-white/75 hover:text-white text-base font-bold px-1 cursor-pointer"
      >
        &times;
      </button>
    </div>
  );
}
