import type { FormEvent } from "react";
import type { CrudField, CrudRecordValue } from "@/types/crud";

interface EntityFormProps {
  view: "Create" | "Edit";
  fields: CrudField[];
  values: Record<string, CrudRecordValue>;
  onChange: (field: string, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  submitLabel: string;
  disabled?: boolean;
}

export const EntityForm = ({
  view,
  fields,
  values,
  onChange,
  onSubmit,
  submitLabel,
  disabled = false,
}: EntityFormProps) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{view} Form</h2>
        <span className="text-xs uppercase tracking-[0.2em] text-slate-500">{view} View</span>
      </div>
      <form className="space-y-4" onSubmit={onSubmit}>
        {fields.map((field) => {
          const value = String(values[field.name] ?? "");
          return (
            <label key={field.name} className="block">
              <span className="mb-1 block text-sm font-medium text-slate-700">{field.label}</span>
              {field.type === "textarea" ? (
                <textarea
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={disabled}
                  className="min-h-[90px] w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none ring-sky-200 transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                />
              ) : field.type === "select" ? (
                <select
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                  required={field.required}
                  disabled={disabled}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none ring-sky-200 transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="">Select {field.label}</option>
                  {field.options?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  value={value}
                  onChange={(event) => onChange(field.name, event.target.value)}
                  placeholder={field.placeholder}
                  required={field.required}
                  disabled={disabled}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none ring-sky-200 transition focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60"
                />
              )}
            </label>
          );
        })}
        <button
          type="submit"
          disabled={disabled}
          className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
        >
          {submitLabel}
        </button>
      </form>
    </section>
  );
};
