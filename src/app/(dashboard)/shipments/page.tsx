import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { createShipmentAction, updateShipmentCarrierAction } from "@/app/(dashboard)/shipments/actions";

export default async function ShipmentsPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: shipments, error: shipmentsError },
    { data: orders, error: ordersError },
    { data: warehouses, error: warehousesError },
    { data: clients, error: clientsError },
  ] = await Promise.all([
    supabase
      .from("shipments")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["shipments"]["Row"][]>(),
    supabase
      .from("orders")
      .select("id, order_number")
      .order("order_number")
      .returns<Pick<Database["public"]["Tables"]["orders"]["Row"], "id" | "order_number">[]>(),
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
  ]);

  if (shipmentsError || ordersError || warehousesError || clientsError) {
    throw new Error(
      shipmentsError?.message || ordersError?.message || warehousesError?.message || clientsError?.message,
    );
  }

  const shipmentRows: Database["public"]["Tables"]["shipments"]["Row"][] = shipments ?? [];
  const orderRows: Pick<Database["public"]["Tables"]["orders"]["Row"], "id" | "order_number">[] = orders ?? [];
  const warehouseRows: Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[] =
    warehouses ?? [];
  const clientRows: Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[] = clients ?? [];

  const orderMap = new Map(orderRows.map((item) => [item.id, item.order_number]));
  const warehouseMap = new Map(warehouseRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const clientMap = new Map(clientRows.map((item) => [item.id, `${item.code} - ${item.name}`]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Shipping</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Create shipments and maintain carrier/tracking details for dispatch.
        </p>
      </section>

      <WorkflowCard title="Shipments" description="Shipment records and delivery progress.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Shipment #</th>
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Client</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Carrier</th>
                <th className="px-3 py-2">Tracking</th>
                <th className="px-3 py-2">Qty</th>
              </tr>
            </thead>
            <tbody>
              {shipmentRows.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{item.shipment_number}</td>
                  <td className="px-3 py-2">{orderMap.get(item.order_id) ?? item.order_id}</td>
                  <td className="px-3 py-2">{warehouseMap.get(item.warehouse_id) ?? item.warehouse_id}</td>
                  <td className="px-3 py-2">{clientMap.get(item.client_id) ?? item.client_id}</td>
                  <td className="px-3 py-2 capitalize">{item.status}</td>
                  <td className="px-3 py-2">{item.carrier ?? "-"}</td>
                  <td className="px-3 py-2">{item.tracking_number ?? "-"}</td>
                  <td className="px-3 py-2">{item.total_shipped_qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <WorkflowCard title="Create Shipment">
          <form action={createShipmentAction} className="space-y-3">
            <input
              name="shipment_number"
              required
              placeholder="Shipment number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Order</span>
              <select name="order_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select order</option>
                {orderRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.order_number}
                  </option>
                ))}
              </select>
            </label>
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
            <input
              name="total_shipped_qty"
              type="number"
              min="0"
              step="0.01"
              defaultValue="0"
              required
              placeholder="Total shipped qty"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Shipment" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Add Carrier & Tracking">
          <form action={updateShipmentCarrierAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Shipment</span>
              <select name="shipment_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select shipment</option>
                {shipmentRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.shipment_number}
                  </option>
                ))}
              </select>
            </label>
            <input
              name="carrier"
              placeholder="Carrier"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="tracking_number"
              placeholder="Tracking number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select name="status" defaultValue="pending" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="pending">Pending</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <SubmitButton label="Update Shipment" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
