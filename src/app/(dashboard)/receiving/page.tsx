import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { addReceiptItemAction, createReceiptAction } from "@/app/(dashboard)/receiving/actions";

export default async function ReceivingPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: receipts, error: receiptsError },
    { data: receiptItems, error: receiptItemsError },
    { data: warehouses, error: warehousesError },
    { data: clients, error: clientsError },
    { data: products, error: productsError },
    { data: locations, error: locationsError },
  ] = await Promise.all([
    supabase
      .from("receipts")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["receipts"]["Row"][]>(),
    supabase
      .from("receipt_items")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<Database["public"]["Tables"]["receipt_items"]["Row"][]>(),
    supabase
      .from("warehouses")
      .select("id, code, name")
      .order("name")
      .returns<Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[]>(),
    supabase
      .from("clients")
      .select("id, code, name")
      .order("name")
      .returns<Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[]>(),
    supabase
      .from("products")
      .select("id, sku, name")
      .order("sku")
      .returns<Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[]>(),
    supabase
      .from("locations")
      .select("id, code")
      .order("code")
      .returns<Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[]>(),
  ]);

  if (receiptsError || receiptItemsError || warehousesError || clientsError || productsError || locationsError) {
    throw new Error(
      receiptsError?.message ||
        receiptItemsError?.message ||
        warehousesError?.message ||
        clientsError?.message ||
        productsError?.message ||
        locationsError?.message,
    );
  }

  const receiptRows: Database["public"]["Tables"]["receipts"]["Row"][] = receipts ?? [];
  const receiptItemRows: Database["public"]["Tables"]["receipt_items"]["Row"][] = receiptItems ?? [];
  const warehouseRows: Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[] =
    warehouses ?? [];
  const clientRows: Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[] = clients ?? [];
  const productRows: Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[] = products ?? [];
  const locationRows: Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[] = locations ?? [];

  const warehouseMap = new Map(warehouseRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const clientMap = new Map(clientRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const productMap = new Map(productRows.map((item) => [item.id, `${item.sku} - ${item.name}`]));
  const receiptMap = new Map(receiptRows.map((item) => [item.id, item.receipt_number]));
  const locationMap = new Map(locationRows.map((item) => [item.id, item.code]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Receiving</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Create receipts, add inbound items, and automatically update inventory balances.
        </p>
      </section>

      <WorkflowCard title="Receipts" description="Current inbound receipts.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Receipt #</th>
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Client</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Expected</th>
                <th className="px-3 py-2">Received</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {receiptRows.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{item.receipt_number}</td>
                  <td className="px-3 py-2">{warehouseMap.get(item.warehouse_id) ?? item.warehouse_id}</td>
                  <td className="px-3 py-2">{clientMap.get(item.client_id) ?? item.client_id}</td>
                  <td className="px-3 py-2 capitalize">{item.status}</td>
                  <td className="px-3 py-2">{item.expected_total_qty}</td>
                  <td className="px-3 py-2">{item.received_total_qty}</td>
                  <td className="px-3 py-2">{new Date(item.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <WorkflowCard title="Recent Receipt Items" description="Latest received lines and quantities.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Receipt</th>
                <th className="px-3 py-2">Line</th>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Expected</th>
                <th className="px-3 py-2">Received</th>
              </tr>
            </thead>
            <tbody>
              {receiptItemRows.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{receiptMap.get(item.receipt_id) ?? item.receipt_id}</td>
                  <td className="px-3 py-2">{item.line_no}</td>
                  <td className="px-3 py-2">{productMap.get(item.product_id) ?? item.product_id}</td>
                  <td className="px-3 py-2">
                    {item.location_id ? locationMap.get(item.location_id) ?? item.location_id : "-"}
                  </td>
                  <td className="px-3 py-2">{item.expected_qty}</td>
                  <td className="px-3 py-2">{item.received_qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <WorkflowCard title="Create Receipt">
          <form action={createReceiptAction} className="space-y-3">
            <input
              name="receipt_number"
              required
              placeholder="Receipt number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Warehouse</span>
              <select name="warehouse_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select warehouse</option>
                {warehouseRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} - {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Client</span>
              <select name="client_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select client</option>
                {clientRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code} - {item.name}
                  </option>
                ))}
              </select>
            </label>
            <select name="status" defaultValue="draft" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="draft">Draft</option>
              <option value="in_progress">In Progress</option>
              <option value="received">Received</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <textarea
              name="notes"
              placeholder="Notes"
              className="min-h-[90px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Receipt" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Add Receipt Item">
          <form action={addReceiptItemAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Receipt</span>
              <select name="receipt_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select receipt</option>
                {receiptRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.receipt_number}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Product</span>
              <select name="product_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select product</option>
                {productRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.sku} - {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Location</span>
              <select name="location_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select location</option>
                {locationRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.code}
                  </option>
                ))}
              </select>
            </label>
            <input
              name="expected_qty"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="Expected quantity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="received_qty"
              type="number"
              step="0.01"
              min="0"
              required
              placeholder="Received quantity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Add Item + Update Inventory" pendingLabel="Posting..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
