"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"checking" | "ok">("checking");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled) return;
        if (data?.authenticated) {
          setStatus("ok");
        } else {
          const search = typeof window !== "undefined" ? window.location.search : "";
          router.replace(`/login?next=${encodeURIComponent(pathname + search)}`);
        }
      })
      .catch(() => {
        if (!cancelled) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (status === "checking") {
    return (
      <main className="max-w-3xl mx-auto px-4 py-16 text-center text-sm text-slate-500">
        Checking your ASKME session...
      </main>
    );
  }

  return <>{children}</>;
}
