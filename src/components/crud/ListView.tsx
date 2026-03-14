import { startCase } from "@/lib/utils";
import type { CrudRecord } from "@/types/crud";

interface ListViewProps {
  title: string;
  columns: string[];
  records: CrudRecord[];
  onEdit: (id: string) => void;
}

export const ListView = ({ title, columns, records, onEdit }: ListViewProps) => {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-panel">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <span className="text-xs uppercase tracking-[0.2em] text-slate-500">List View</span>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left">
              {columns.map((column) => (
                <th key={column} className="px-3 py-3 font-medium text-slate-600">
                  {startCase(column)}
                </th>
              ))}
              <th className="px-3 py-3 font-medium text-slate-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id} className="border-b border-slate-100">
                {columns.map((column) => (
                  <td key={`${record.id}-${column}`} className="px-3 py-3 text-slate-700">
                    {record[column] ?? "-"}
                  </td>
                ))}
                <td className="px-3 py-3">
                  <button
                    type="button"
                    onClick={() => onEdit(record.id)}
                    className="rounded-md border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 transition-colors hover:bg-sky-100"
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
