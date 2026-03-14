import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import {
  createLocationAction,
  deleteLocationAction,
  updateLocationAction,
} from "@/app/(dashboard)/locations/actions";

export default async function LocationsPage() {
  const supabase = createSupabaseServerClient();
  const [{ data: locations, error: locationsError }, { data: warehouses, error: warehousesError }] =
    await Promise.all([
      supabase
        .from("locations")
        .select("*")
        .order("created_at", { ascending: false })
        .returns<Database["public"]["Tables"]["locations"]["Row"][]>(),
      supabase
        .from("warehouses")
        .select("id, code, name")
        .order("name")
        .returns<Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[]>(),
    ]);

  if (locationsError || warehousesError) {
    throw new Error(locationsError?.message || warehousesError?.message);
  }

  const locationRows = locations ?? [];
  const warehouseRows = warehouses ?? [];
  const warehouseMap = new Map(warehouseRows.map((warehouse) => [warehouse.id, `${warehouse.code} - ${warehouse.name}`]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Locations</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Manage physical location bins and capacities.</p>
      </section>

      <WorkflowCard title="Location List" description="All locations by warehouse.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Zone</th>
                <th className="px-3 py-2">Aisle</th>
                <th className="px-3 py-2">Rack</th>
                <th className="px-3 py-2">Bin</th>
                <th className="px-3 py-2">Capacity</th>
                <th className="px-3 py-2">Active</th>
              </tr>
            </thead>
            <tbody>
              {locationRows.map((location) => (
                <tr key={location.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{warehouseMap.get(location.warehouse_id) ?? location.warehouse_id}</td>
                  <td className="px-3 py-2">{location.code}</td>
                  <td className="px-3 py-2">{location.zone ?? "-"}</td>
                  <td className="px-3 py-2">{location.aisle ?? "-"}</td>
                  <td className="px-3 py-2">{location.rack ?? "-"}</td>
                  <td className="px-3 py-2">{location.bin ?? "-"}</td>
                  <td className="px-3 py-2">{location.capacity_qty}</td>
                  <td className="px-3 py-2">{location.is_active ? "Yes" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Location">
          <form action={createLocationAction} className="space-y-3">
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
            <input name="code" required placeholder="Location code" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="zone" placeholder="Zone" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="aisle" placeholder="Aisle" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="rack" placeholder="Rack" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="bin" placeholder="Bin" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input
              name="capacity_qty"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              required
              placeholder="Capacity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Location" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Location">
          <form action={updateLocationAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Location</span>
              <select name="location_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select location</option>
                {locationRows.map((location) => (
                  <option key={location.id} value={location.id}>
                    {(warehouseMap.get(location.warehouse_id) ?? location.warehouse_id) + " - " + location.code}
                  </option>
                ))}
              </select>
            </label>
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
            <input name="code" required placeholder="Updated location code" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="zone" placeholder="Zone" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="aisle" placeholder="Aisle" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="rack" placeholder="Rack" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input name="bin" placeholder="Bin" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            <input
              name="capacity_qty"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              required
              placeholder="Capacity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select name="is_active" defaultValue="true" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <SubmitButton label="Update Location" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Delete Location">
          <form action={deleteLocationAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Location</span>
              <select name="location_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select location</option>
                {locationRows.map((location) => (
                  <option key={location.id} value={location.id}>
                    {(warehouseMap.get(location.warehouse_id) ?? location.warehouse_id) + " - " + location.code}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton label="Delete Location" pendingLabel="Deleting..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
