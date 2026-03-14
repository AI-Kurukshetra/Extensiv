import { AuthFormCard } from "@/components/auth/AuthFormCard";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -left-28 top-8 h-72 w-72 rounded-full bg-cyan-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 bottom-2 h-64 w-64 rounded-full bg-lime-300/20 blur-3xl" />
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="glass-panel animate-[drift_7s_ease-in-out_infinite] rounded-2xl p-7 md:p-9">
          <p className="mono text-xs uppercase tracking-[0.22em] text-cyan-200/85">Unified Warehouse Interface</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight text-slate-100 md:text-5xl">
            Operate Every Warehouse Workflow From One Command Surface.
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300/85 md:text-base">
            Real-time receiving, inventory, picking, and shipment operations with secure Supabase-backed access and
            workflow actions.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {["Realtime KPIs", "Task Automation", "Audit Friendly"].map((label) => (
              <div key={label} className="rounded-xl border border-cyan-200/20 bg-cyan-300/5 px-3 py-3 text-sm text-cyan-100">
                {label}
              </div>
            ))}
          </div>
        </section>
        <AuthFormCard
          mode="login"
          title="Sign In"
          description="Access your warehouse operations dashboard."
          submitLabel="Sign In"
          alternateHref="/signup"
          alternateLabel="Create account"
          alternateText="New to Extensiv?"
          redirectTo="/dashboard"
        />
      </div>
    </main>
  );
}
