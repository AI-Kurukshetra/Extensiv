"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { startCase } from "@/lib/utils";

export const AppHeader = () => {
  const pathname = usePathname();
  const [timestamp, setTimestamp] = useState(() => new Date());

  useEffect(() => {
    const interval = window.setInterval(() => setTimestamp(new Date()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  const title = useMemo(() => {
    if (pathname === "/dashboard") {
      return "Operations Dashboard";
    }
    const segment = pathname.split("/").filter(Boolean).pop();
    return segment ? startCase(segment) : "Workspace";
  }, [pathname]);

  return (
    <header className="glass-panel mb-5 rounded-2xl px-4 py-3 md:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="mono text-xs uppercase tracking-[0.22em] text-cyan-200/80">Realtime Control Surface</p>
          <h2 className="mt-1 text-xl font-semibold text-slate-100 md:text-2xl">{title}</h2>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-cyan-200/20 bg-cyan-300/5 px-3 py-2">
          <span className="status-dot" />
          <p className="mono text-xs text-cyan-100/85">{timestamp.toLocaleString()}</p>
        </div>
      </div>
    </header>
  );
};
