"use client";

import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const res = await deferredPrompt.userChoice;
    if (res.outcome === "accepted") {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="fixed bottom-24 md:bottom-5 right-4 z-40 max-w-xs bg-[#0022CC] text-white rounded-2xl p-3.5 shadow-xl border border-white/20 flex items-center gap-3">
      <img
        src="/icons/icon-192.png"
        alt="ASKME Ghana"
        className="w-10 h-10 rounded-xl shrink-0 border border-white/25"
      />
      <div className="flex-1 min-w-0">
        <p className="text-xs font-extrabold truncate">Install ASKME App</p>
        <p className="text-[11px] text-sky-100 truncate">
          Add to your home screen
        </p>
      </div>
      <button
        type="button"
        onClick={() => void handleInstall()}
        className="px-3 py-1.5 rounded-full bg-white text-[#0022CC] text-xs font-extrabold shrink-0 cursor-pointer"
      >
        Install
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss install prompt"
        className="text-white/75 hover:text-white text-sm font-bold cursor-pointer"
      >
        &times;
      </button>
    </div>
  );
}
