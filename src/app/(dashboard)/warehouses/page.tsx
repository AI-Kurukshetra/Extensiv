import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import {
  createWarehouseAction,
  deleteWarehouseAction,
  updateWarehouseAction,
} from "@/app/(dashboard)/warehouses/actions";

export default async function WarehousesPage() {
  const supabase = createSupabaseServerClient();
  const { data: warehouses, error } = await supabase
    .from("warehouses")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Database["public"]["Tables"]["warehouses"]["Row"][]>();

  if (error) {
    throw new Error(error.message);
  }

  const warehouseRows = warehouses ?? [];

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Warehouses</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Manage facilities and core address metadata.</p>
      </section>

      <WorkflowCard title="Warehouse List" description="All configured warehouses from Supabase.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">City</th>
                <th className="px-3 py-2">State</th>
                <th className="px-3 py-2">Country</th>
                <th className="px-3 py-2">Active</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {warehouseRows.map((warehouse) => (
                <tr key={warehouse.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{warehouse.code}</td>
                  <td className="px-3 py-2">{warehouse.name}</td>
                  <td className="px-3 py-2">{warehouse.city ?? "-"}</td>
                  <td className="px-3 py-2">{warehouse.state ?? "-"}</td>
                  <td className="px-3 py-2">{warehouse.country ?? "-"}</td>
                  <td className="px-3 py-2">{warehouse.is_active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">{new Date(warehouse.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Warehouse">
          <form action={createWarehouseAction} className="space-y-3">
            <input name="code" required placeholder="Code (WH-AUS)" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="name" required placeholder="Warehouse Name" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="address_line1" placeholder="Address Line 1" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="address_line2" placeholder="Address Line 2" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="city" placeholder="City" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="state" placeholder="State" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="postal_code" placeholder="Postal Code" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="country" placeholder="Country" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <SubmitButton label="Create Warehouse" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Warehouse">
          <form action={updateWarehouseAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Warehouse</span>
              <select name="warehouse_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select warehouse</option>
                {warehouseRows.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.code} - {warehouse.name}
                  </option>
                ))}
              </select>
            </label>
            <input name="code" required placeholder="Updated code" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="name" required placeholder="Updated name" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="address_line1" placeholder="Address Line 1" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="address_line2" placeholder="Address Line 2" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="city" placeholder="City" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="state" placeholder="State" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="postal_code" placeholder="Postal Code" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="country" placeholder="Country" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <select name="is_active" defaultValue="true" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <SubmitButton label="Update Warehouse" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Delete Warehouse">
          <form action={deleteWarehouseAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Warehouse</span>
              <select name="warehouse_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select warehouse</option>
                {warehouseRows.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>
                    {warehouse.code} - {warehouse.name}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton label="Delete Warehouse" pendingLabel="Deleting..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
