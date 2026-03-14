"use client";

import { useFormStatus } from "react-dom";

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
}

export const SubmitButton = ({ label, pendingLabel = "Saving..." }: SubmitButtonProps) => {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mono relative w-full overflow-hidden rounded-xl border border-cyan-200/40 bg-gradient-to-r from-cyan-400/90 to-lime-300/85 px-4 py-2 text-sm font-semibold uppercase tracking-[0.14em] text-slate-950 transition duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-55"
    >
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.45),transparent)] opacity-50" />
      {pending ? pendingLabel : label}
    </button>
  );
};
