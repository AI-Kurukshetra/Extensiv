"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { dashboardNavigation } from "@/lib/navigation";
import { getSupabaseClient } from "@/lib/supabaseClient";
import { cn } from "@/lib/utils";

export const Sidebar = () => {
  const pathname = usePathname();
  const router = useRouter();

  const onLogout = async () => {
    const supabase = getSupabaseClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <aside className="glass-panel m-3 w-auto rounded-2xl px-4 py-5 text-slate-200 md:sticky md:top-3 md:m-3 md:h-[calc(100vh-1.5rem)] md:w-72 md:px-5">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <p className="mono text-xs uppercase tracking-[0.24em] text-cyan-200/90">Extensiv</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight text-slate-100">WMS Command</h1>
        </div>
        <span className="status-dot mt-2" />
      </div>
      <nav className="grid grid-cols-2 gap-2 overflow-x-auto pr-1 md:grid-cols-1">
        {dashboardNavigation.map((item) => {
          const isActive = pathname === item.href;
          const labelGlyph = item.label.slice(0, 2).toUpperCase();
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-2 rounded-xl border px-3 py-2 text-sm transition-all duration-200",
                isActive
                  ? "border-cyan-300/40 bg-cyan-300/15 text-cyan-100"
                  : "border-transparent text-slate-300 hover:border-cyan-200/20 hover:bg-cyan-100/5 hover:text-slate-100",
              )}
            >
              <span
                className={cn(
                  "mono inline-flex h-6 w-6 items-center justify-center rounded-md text-[10px] font-semibold",
                  isActive ? "bg-cyan-100/20 text-cyan-100" : "bg-slate-700/70 text-slate-200",
                )}
              >
                {labelGlyph}
              </span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="mt-6 rounded-xl border border-cyan-200/20 bg-cyan-300/5 p-3 text-xs leading-relaxed text-cyan-100/90">
        Live Supabase workflows are active. Recommended flow: master data, receiving, orders, picking, shipments.
      </div>
      <button
        type="button"
        onClick={() => void onLogout()}
        className="mt-4 w-full rounded-xl border border-rose-200/30 bg-rose-400/10 px-3 py-2 text-sm font-medium text-rose-100 transition hover:bg-rose-400/20"
      >
        Logout
      </button>
    </aside>
  );
};
