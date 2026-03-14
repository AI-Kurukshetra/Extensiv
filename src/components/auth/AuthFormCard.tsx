"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { getSupabaseClient } from "@/lib/supabaseClient";

interface AuthFormCardProps {
  mode: "login" | "signup";
  title: string;
  description: string;
  submitLabel: string;
  alternateHref: string;
  alternateLabel: string;
  alternateText: string;
  redirectTo?: string;
}

export const AuthFormCard = ({
  mode,
  title,
  description,
  submitLabel,
  alternateHref,
  alternateLabel,
  alternateText,
  redirectTo = "/dashboard",
}: AuthFormCardProps) => {
  const router = useRouter();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    const submitAuth = async () => {
      setError("");
      setSuccess("");
      setIsSubmitting(true);
      try {
        const supabase = getSupabaseClient();

        if (mode === "login") {
          const { error: loginError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (loginError) {
            setError(loginError.message);
            setIsSubmitting(false);
            return;
          }

          const nextPath =
            typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("next") : null;
          router.push(nextPath || redirectTo);
          router.refresh();
          return;
        }

        const emailRedirectTo =
          typeof window !== "undefined" ? `${window.location.origin}${redirectTo}` : undefined;

        const { error: signUpError, data } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          setIsSubmitting(false);
          return;
        }

        if (data.session) {
          router.push(redirectTo);
          router.refresh();
          return;
        }

        setSuccess("Signup successful. Please check your email to verify your account.");
        setIsSubmitting(false);
      } catch (caughtError) {
        const message = caughtError instanceof Error ? caughtError.message : "Authentication failed.";
        setError(message);
        setIsSubmitting(false);
      }
    };

    void submitAuth();
  };

  return (
    <div className="glass-panel relative w-full max-w-md overflow-hidden rounded-2xl p-6">
      <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-cyan-300/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 h-36 w-36 rounded-full bg-lime-300/20 blur-3xl" />
      <p className="mono text-xs uppercase tracking-[0.22em] text-cyan-200/90">{mode === "login" ? "Welcome Back" : "New Operator"}</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-100">{title}</h1>
      <p className="mt-2 text-sm text-slate-300/85">{description}</p>
      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <label className="block">
          <span className="mb-1 block text-sm font-medium text-slate-200">Email</span>
          <input
            type="email"
            name="email"
            required
            placeholder="name@company.com"
            className="w-full rounded-xl border border-cyan-200/30 bg-slate-900/50 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-300/75 focus:ring-2 focus:ring-cyan-300/20"
          />
        </label>
        <label className="block">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-200">Password</span>
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="mono text-[11px] uppercase tracking-[0.16em] text-cyan-200/80 transition hover:text-cyan-100"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            required
            placeholder="********"
            className="w-full rounded-xl border border-cyan-200/30 bg-slate-900/50 px-3 py-2 text-sm text-slate-100 outline-none transition focus:border-cyan-300/75 focus:ring-2 focus:ring-cyan-300/20"
          />
        </label>
        {error ? <p className="rounded-lg border border-rose-300/40 bg-rose-400/10 px-3 py-2 text-sm text-rose-100">{error}</p> : null}
        {success ? (
          <p className="rounded-lg border border-emerald-300/40 bg-emerald-400/10 px-3 py-2 text-sm text-emerald-100">
            {success}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={isSubmitting}
          className="mono relative w-full overflow-hidden rounded-xl border border-cyan-200/40 bg-gradient-to-r from-cyan-400/90 to-lime-300/85 px-4 py-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-950 transition duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
        >
          <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.45),transparent)] opacity-50" />
          {isSubmitting ? "Please wait..." : submitLabel}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-300/90">
        {alternateText}{" "}
        <Link href={alternateHref} className="font-semibold text-cyan-200 transition hover:text-cyan-100">
          {alternateLabel}
        </Link>
      </p>
    </div>
  );
};
