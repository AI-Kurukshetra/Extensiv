import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { createClientAction, deleteClientAction, updateClientAction } from "@/app/(dashboard)/clients/actions";

export default async function ClientsPage() {
  const supabase = createSupabaseServerClient();
  const { data: clients, error } = await supabase
    .from("clients")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Database["public"]["Tables"]["clients"]["Row"][]>();

  if (error) {
    throw new Error(error.message);
  }

  const clientRows = clients ?? [];

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Clients</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Manage client accounts and contact metadata.</p>
      </section>

      <WorkflowCard title="Client List" description="All clients from Supabase.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Contact Name</th>
                <th className="px-3 py-2">Contact Email</th>
                <th className="px-3 py-2">Contact Phone</th>
                <th className="px-3 py-2">Active</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {clientRows.map((client) => (
                <tr key={client.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{client.code}</td>
                  <td className="px-3 py-2">{client.name}</td>
                  <td className="px-3 py-2">{client.contact_name ?? "-"}</td>
                  <td className="px-3 py-2">{client.contact_email ?? "-"}</td>
                  <td className="px-3 py-2">{client.contact_phone ?? "-"}</td>
                  <td className="px-3 py-2">{client.is_active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">{new Date(client.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Client">
          <form action={createClientAction} className="space-y-3">
            <input
              name="code"
              required
              placeholder="Client code"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="name"
              required
              placeholder="Client name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_name"
              placeholder="Contact name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_email"
              type="email"
              placeholder="Contact email"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_phone"
              placeholder="Contact phone"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Client" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Client">
          <form action={updateClientAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Client</span>
              <select name="client_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select client</option>
                {clientRows.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.code} - {client.name}
                  </option>
                ))}
              </select>
            </label>
            <input
              name="code"
              required
              placeholder="Updated code"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="name"
              required
              placeholder="Updated name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_name"
              placeholder="Contact name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_email"
              type="email"
              placeholder="Contact email"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="contact_phone"
              placeholder="Contact phone"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select name="is_active" defaultValue="true" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <SubmitButton label="Update Client" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Delete Client">
          <form action={deleteClientAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Client</span>
              <select name="client_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select client</option>
                {clientRows.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.code} - {client.name}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton label="Delete Client" pendingLabel="Deleting..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
