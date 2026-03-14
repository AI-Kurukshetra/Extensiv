import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { adjustInventoryQuantityAction } from "@/app/(dashboard)/inventory/actions";

export default async function InventoryPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: inventory, error: inventoryError },
    { data: products, error: productsError },
    { data: locations, error: locationsError },
    { data: warehouses, error: warehousesError },
  ] = await Promise.all([
    supabase
      .from("inventory")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["inventory"]["Row"][]>(),
    supabase
      .from("products")
      .select("id, sku, name")
      .returns<Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[]>(),
    supabase
      .from("locations")
      .select("id, code")
      .returns<Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[]>(),
    supabase
      .from("warehouses")
      .select("id, code, name")
      .returns<Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[]>(),
  ]);

  if (inventoryError || productsError || locationsError || warehousesError) {
    throw new Error(
      inventoryError?.message || productsError?.message || locationsError?.message || warehousesError?.message,
    );
  }

  const inventoryRows: Database["public"]["Tables"]["inventory"]["Row"][] = inventory ?? [];
  const productRows: Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[] = products ?? [];
  const locationRows: Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[] = locations ?? [];
  const warehouseRows: Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[] =
    warehouses ?? [];

  const productMap = new Map(productRows.map((item) => [item.id, `${item.sku} - ${item.name}`]));
  const locationMap = new Map(locationRows.map((item) => [item.id, item.code]));
  const warehouseMap = new Map(warehouseRows.map((item) => [item.id, `${item.code} - ${item.name}`]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Inventory</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">View on-hand stock and post quantity adjustments.</p>
      </section>

      <WorkflowCard title="Inventory List" description="Live stock balances by warehouse, location, and SKU.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">On Hand</th>
                <th className="px-3 py-2">Reserved</th>
                <th className="px-3 py-2">Damaged</th>
                <th className="px-3 py-2">Available</th>
              </tr>
            </thead>
            <tbody>
              {inventoryRows.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{warehouseMap.get(item.warehouse_id) ?? item.warehouse_id}</td>
                  <td className="px-3 py-2">{locationMap.get(item.location_id) ?? item.location_id}</td>
                  <td className="px-3 py-2">{productMap.get(item.product_id) ?? item.product_id}</td>
                  <td className="px-3 py-2">{item.quantity_on_hand}</td>
                  <td className="px-3 py-2">{item.quantity_reserved}</td>
                  <td className="px-3 py-2">{item.quantity_damaged}</td>
                  <td className="px-3 py-2">{item.quantity_available}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <WorkflowCard
        title="Adjust Quantity"
        description="Use positive values to add stock and negative values to reduce stock."
      >
        <form action={adjustInventoryQuantityAction} className="grid gap-3 md:grid-cols-2">
          <label className="block text-sm md:col-span-2">
            <span className="mb-1 block text-slate-700">Inventory Record</span>
            <select name="inventory_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
              <option value="">Select inventory</option>
              {inventoryRows.map((item) => (
                <option key={item.id} value={item.id}>
                  {(productMap.get(item.product_id) ?? item.product_id) +
                    " | " +
                    (locationMap.get(item.location_id) ?? item.location_id) +
                    " | On Hand: " +
                    item.quantity_on_hand}
                </option>
              ))}
            </select>
          </label>
          <input
            name="adjustment_qty"
            type="number"
            step="0.01"
            required
            placeholder="Adjustment quantity"
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
          />
          <SubmitButton label="Post Adjustment" pendingLabel="Applying..." />
        </form>
      </WorkflowCard>
    </div>
  );
}
