import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import {
  createQuickOrderAction,
  updateDashboardOrderStatusAction,
  updateDashboardReceiptStatusAction,
} from "@/app/(dashboard)/dashboard/actions";

export default async function DashboardPage() {
  const supabase = createSupabaseServerClient();

  const [
    { count: warehouseCount, error: warehousesCountError },
    { count: locationCount, error: locationsCountError },
    { count: productCount, error: productsCountError },
    { count: inventoryCount, error: inventoryCountError },
    { data: recentOrders, error: recentOrdersError },
    { data: recentReceipts, error: recentReceiptsError },
    { data: recentShipments, error: recentShipmentsError },
    { data: warehouses, error: warehousesError },
    { data: clients, error: clientsError },
  ] = await Promise.all([
    supabase.from("warehouses").select("id", { count: "exact", head: true }),
    supabase.from("locations").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("inventory").select("id", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("id, order_number, status, total_order_qty, created_at")
      .order("created_at", { ascending: false })
      .limit(8)
      .returns<Pick<Database["public"]["Tables"]["orders"]["Row"], "id" | "order_number" | "status" | "total_order_qty" | "created_at">[]>(),
    supabase
      .from("receipts")
      .select("id, receipt_number, status, received_total_qty, created_at")
      .order("created_at", { ascending: false })
      .limit(8)
      .returns<
        Pick<
          Database["public"]["Tables"]["receipts"]["Row"],
          "id" | "receipt_number" | "status" | "received_total_qty" | "created_at"
        >[]
      >(),
    supabase
      .from("shipments")
      .select("id, shipment_number, status, carrier, tracking_number, created_at")
      .order("created_at", { ascending: false })
      .limit(8)
      .returns<
        Pick<
          Database["public"]["Tables"]["shipments"]["Row"],
          "id" | "shipment_number" | "status" | "carrier" | "tracking_number" | "created_at"
        >[]
      >(),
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

  if (
    warehousesCountError ||
    locationsCountError ||
    productsCountError ||
    inventoryCountError ||
    recentOrdersError ||
    recentReceiptsError ||
    recentShipmentsError ||
    warehousesError ||
    clientsError
  ) {
    throw new Error(
      warehousesCountError?.message ||
        locationsCountError?.message ||
        productsCountError?.message ||
        inventoryCountError?.message ||
        recentOrdersError?.message ||
        recentReceiptsError?.message ||
        recentShipmentsError?.message ||
        warehousesError?.message ||
        clientsError?.message,
    );
  }

  const orderRows = recentOrders ?? [];
  const receiptRows = recentReceipts ?? [];
  const shipmentRows = recentShipments ?? [];
  const warehouseRows = warehouses ?? [];
  const clientRows = clients ?? [];
  const metrics = [
    { label: "Warehouses", value: warehouseCount ?? 0, hint: "Facilities online", tint: "from-cyan-400/80 to-cyan-200/60" },
    { label: "Locations", value: locationCount ?? 0, hint: "Storage slots mapped", tint: "from-lime-400/80 to-lime-200/60" },
    { label: "Products", value: productCount ?? 0, hint: "Active SKUs", tint: "from-amber-300/80 to-orange-200/60" },
    { label: "Inventory", value: inventoryCount ?? 0, hint: "Stock records", tint: "from-sky-400/80 to-teal-200/60" },
  ];

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Operations Dashboard</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Live operational summary and quick workflow actions.</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <article key={metric.label} className="workflow-card overflow-hidden p-5">
            <div className="flex items-start justify-between gap-3">
              <p className="mono text-[11px] uppercase tracking-[0.18em] text-slate-300/80">{metric.label}</p>
              <span className="status-dot" />
            </div>
            <p className="mt-3 text-4xl font-semibold text-slate-100">{metric.value}</p>
            <p className="mt-1 text-sm text-slate-300/85">{metric.hint}</p>
            <div className="mt-4 h-2 rounded-full bg-slate-900/60">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${metric.tint}`}
                style={{ width: `${Math.min(100, 20 + Number(metric.value) * 7)}%` }}
              />
            </div>
          </article>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Recent Orders">
          <div className="space-y-2">
            {orderRows.map((order) => (
              <div key={order.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{order.order_number}</p>
                <p className="text-slate-600">Status: {order.status}</p>
                <p className="text-slate-600">Qty: {order.total_order_qty}</p>
              </div>
            ))}
          </div>
        </WorkflowCard>

        <WorkflowCard title="Recent Receipts">
          <div className="space-y-2">
            {receiptRows.map((receipt) => (
              <div key={receipt.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{receipt.receipt_number}</p>
                <p className="text-slate-600">Status: {receipt.status}</p>
                <p className="text-slate-600">Received: {receipt.received_total_qty}</p>
              </div>
            ))}
          </div>
        </WorkflowCard>

        <WorkflowCard title="Recent Shipments">
          <div className="space-y-2">
            {shipmentRows.map((shipment) => (
              <div key={shipment.id} className="rounded-lg border border-slate-200 px-3 py-2 text-sm">
                <p className="font-medium text-slate-900">{shipment.shipment_number}</p>
                <p className="text-slate-600">Status: {shipment.status}</p>
                <p className="text-slate-600">
                  {shipment.carrier ?? "No carrier"} {shipment.tracking_number ? `| ${shipment.tracking_number}` : ""}
                </p>
              </div>
            ))}
          </div>
        </WorkflowCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Quick Order">
          <form action={createQuickOrderAction} className="space-y-3">
            <input
              name="order_number"
              required
              placeholder="Order number"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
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
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Required Ship Date</span>
              <input
                name="required_ship_date"
                type="date"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <SubmitButton label="Create Order" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Order Status">
          <form action={updateDashboardOrderStatusAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Order</span>
              <select name="order_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select order</option>
                {orderRows.map((order) => (
                  <option key={order.id} value={order.id}>
                    {order.order_number} ({order.status})
                  </option>
                ))}
              </select>
            </label>
            <select name="status" defaultValue="draft" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="draft">Draft</option>
              <option value="allocated">Allocated</option>
              <option value="picking">Picking</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <SubmitButton label="Update Order" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Receipt Status">
          <form action={updateDashboardReceiptStatusAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Receipt</span>
              <select name="receipt_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select receipt</option>
                {receiptRows.map((receipt) => (
                  <option key={receipt.id} value={receipt.id}>
                    {receipt.receipt_number} ({receipt.status})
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
            <SubmitButton label="Update Receipt" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
