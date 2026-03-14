import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { addOrderItemAction, createOrderAction, updateOrderStatusAction } from "@/app/(dashboard)/orders/actions";

export default async function OrdersPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: orders, error: ordersError },
    { data: orderItems, error: orderItemsError },
    { data: warehouses, error: warehousesError },
    { data: clients, error: clientsError },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["orders"]["Row"][]>(),
    supabase
      .from("order_items")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<Database["public"]["Tables"]["order_items"]["Row"][]>(),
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
  ]);

  if (ordersError || orderItemsError || warehousesError || clientsError || productsError) {
    throw new Error(
      ordersError?.message ||
        orderItemsError?.message ||
        warehousesError?.message ||
        clientsError?.message ||
        productsError?.message,
    );
  }

  const orderRows: Database["public"]["Tables"]["orders"]["Row"][] = orders ?? [];
  const orderItemRows: Database["public"]["Tables"]["order_items"]["Row"][] = orderItems ?? [];
  const warehouseRows: Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[] =
    warehouses ?? [];
  const clientRows: Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[] = clients ?? [];
  const productRows: Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[] = products ?? [];

  const warehouseMap = new Map(warehouseRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const clientMap = new Map(clientRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const productMap = new Map(productRows.map((item) => [item.id, `${item.sku} - ${item.name}`]));
  const orderMap = new Map(orderRows.map((item) => [item.id, item.order_number]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Orders</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Create orders, add line items, and manage order lifecycle status.
        </p>
      </section>

      <WorkflowCard title="Orders" description="Current outbound orders.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Order #</th>
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Client</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Order Qty</th>
                <th className="px-3 py-2">Order Date</th>
                <th className="px-3 py-2">Required Ship</th>
              </tr>
            </thead>
            <tbody>
              {orderRows.map((order) => (
                <tr key={order.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{order.order_number}</td>
                  <td className="px-3 py-2">{warehouseMap.get(order.warehouse_id) ?? order.warehouse_id}</td>
                  <td className="px-3 py-2">{clientMap.get(order.client_id) ?? order.client_id}</td>
                  <td className="px-3 py-2 capitalize">{order.status}</td>
                  <td className="px-3 py-2">{order.total_order_qty}</td>
                  <td className="px-3 py-2">{order.order_date}</td>
                  <td className="px-3 py-2">{order.required_ship_date ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <WorkflowCard title="Order Items" description="Latest order item lines.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Line</th>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">Ordered</th>
                <th className="px-3 py-2">Allocated</th>
                <th className="px-3 py-2">Shipped</th>
              </tr>
            </thead>
            <tbody>
              {orderItemRows.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{orderMap.get(item.order_id) ?? item.order_id}</td>
                  <td className="px-3 py-2">{item.line_no}</td>
                  <td className="px-3 py-2">{productMap.get(item.product_id) ?? item.product_id}</td>
                  <td className="px-3 py-2">{item.ordered_qty}</td>
                  <td className="px-3 py-2">{item.allocated_qty}</td>
                  <td className="px-3 py-2">{item.shipped_qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Order">
          <form action={createOrderAction} className="space-y-3">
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
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Order Date</span>
              <input name="order_date" type="date" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Required Ship Date</span>
              <input
                name="required_ship_date"
                type="date"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </label>
            <textarea
              name="notes"
              placeholder="Notes"
              className="min-h-[90px] w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Order" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Add Order Item">
          <form action={addOrderItemAction} className="space-y-3">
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
            <input
              name="ordered_qty"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="Ordered quantity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Add Order Item" pendingLabel="Adding..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Order Status">
          <form action={updateOrderStatusAction} className="space-y-3">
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
            <select name="status" defaultValue="draft" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="draft">Draft</option>
              <option value="allocated">Allocated</option>
              <option value="picking">Picking</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <SubmitButton label="Update Status" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
