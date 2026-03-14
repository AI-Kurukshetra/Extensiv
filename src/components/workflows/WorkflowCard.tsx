import type { ReactNode } from "react";

interface WorkflowCardProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export const WorkflowCard = ({ title, description, children }: WorkflowCardProps) => {
  return (
    <section className="workflow-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-300/85">{description}</p> : null}
        </div>
        <span className="mono rounded-md border border-cyan-200/30 bg-cyan-300/10 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-cyan-100">
          Live
        </span>
      </div>
      <div className="workflow-card-content">{children}</div>
    </section>
  );
};
