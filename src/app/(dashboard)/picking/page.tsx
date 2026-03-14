import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { generatePickTaskAction, markPickedAction } from "@/app/(dashboard)/picking/actions";

export default async function PickingPage() {
  const supabase = createSupabaseServerClient();

  const [
    { data: pickTasks, error: pickTasksError },
    { data: orderItems, error: orderItemsError },
    { data: orders, error: ordersError },
    { data: warehouses, error: warehousesError },
    { data: locations, error: locationsError },
    { data: products, error: productsError },
  ] = await Promise.all([
    supabase
      .from("pick_tasks")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["pick_tasks"]["Row"][]>(),
    supabase
      .from("order_items")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200)
      .returns<Database["public"]["Tables"]["order_items"]["Row"][]>(),
    supabase
      .from("orders")
      .select("id, order_number")
      .returns<Pick<Database["public"]["Tables"]["orders"]["Row"], "id" | "order_number">[]>(),
    supabase
      .from("warehouses")
      .select("id, code, name")
      .returns<Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[]>(),
    supabase
      .from("locations")
      .select("id, code")
      .returns<Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[]>(),
    supabase
      .from("products")
      .select("id, sku, name")
      .returns<Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[]>(),
  ]);

  if (pickTasksError || orderItemsError || ordersError || warehousesError || locationsError || productsError) {
    throw new Error(
      pickTasksError?.message ||
        orderItemsError?.message ||
        ordersError?.message ||
        warehousesError?.message ||
        locationsError?.message ||
        productsError?.message,
    );
  }

  const pickTaskRows: Database["public"]["Tables"]["pick_tasks"]["Row"][] = pickTasks ?? [];
  const orderItemRows: Database["public"]["Tables"]["order_items"]["Row"][] = orderItems ?? [];
  const orderRows: Pick<Database["public"]["Tables"]["orders"]["Row"], "id" | "order_number">[] = orders ?? [];
  const warehouseRows: Pick<Database["public"]["Tables"]["warehouses"]["Row"], "id" | "code" | "name">[] =
    warehouses ?? [];
  const locationRows: Pick<Database["public"]["Tables"]["locations"]["Row"], "id" | "code">[] = locations ?? [];
  const productRows: Pick<Database["public"]["Tables"]["products"]["Row"], "id" | "sku" | "name">[] = products ?? [];

  const orderMap = new Map(orderRows.map((item) => [item.id, item.order_number]));
  const warehouseMap = new Map(warehouseRows.map((item) => [item.id, `${item.code} - ${item.name}`]));
  const locationMap = new Map(locationRows.map((item) => [item.id, item.code]));
  const productMap = new Map(productRows.map((item) => [item.id, `${item.sku} - ${item.name}`]));

  const orderItemLabelMap = new Map(
    orderItemRows.map((item) => [
      item.id,
      `${orderMap.get(item.order_id) ?? item.order_id} | Line ${item.line_no} | ${productMap.get(item.product_id) ?? item.product_id}`,
    ]),
  );

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Picking</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Generate pick tasks and mark quantities picked.</p>
      </section>

      <WorkflowCard title="Pick Tasks" description="Current task queue for picking operations.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">Order Item</th>
                <th className="px-3 py-2">Warehouse</th>
                <th className="px-3 py-2">Location</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">To Pick</th>
                <th className="px-3 py-2">Picked</th>
                <th className="px-3 py-2">Priority</th>
              </tr>
            </thead>
            <tbody>
              {pickTaskRows.map((task) => (
                <tr key={task.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{orderItemLabelMap.get(task.order_item_id) ?? task.order_item_id}</td>
                  <td className="px-3 py-2">{warehouseMap.get(task.warehouse_id) ?? task.warehouse_id}</td>
                  <td className="px-3 py-2">{locationMap.get(task.location_id) ?? task.location_id}</td>
                  <td className="px-3 py-2 capitalize">{task.status}</td>
                  <td className="px-3 py-2">{task.quantity_to_pick}</td>
                  <td className="px-3 py-2">{task.quantity_picked}</td>
                  <td className="px-3 py-2">{task.priority}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-2">
        <WorkflowCard title="Generate Pick Task">
          <form action={generatePickTaskAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Order Item</span>
              <select name="order_item_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select order item</option>
                {orderItemRows.map((item) => (
                  <option key={item.id} value={item.id}>
                    {orderItemLabelMap.get(item.id)}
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
              name="quantity_to_pick"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="Quantity to pick"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="priority"
              type="number"
              min="1"
              step="1"
              defaultValue="100"
              required
              placeholder="Priority"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Generate Pick Task" pendingLabel="Generating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Mark Items Picked">
          <form action={markPickedAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Pick Task</span>
              <select name="pick_task_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select task</option>
                {pickTaskRows.map((task) => (
                  <option key={task.id} value={task.id}>
                    {(orderItemLabelMap.get(task.order_item_id) ?? task.order_item_id) +
                      " | To Pick: " +
                      task.quantity_to_pick +
                      " | Picked: " +
                      task.quantity_picked}
                  </option>
                ))}
              </select>
            </label>
            <input
              name="quantity_picked"
              type="number"
              min="0"
              step="0.01"
              required
              placeholder="Picked quantity"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Mark Picked" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
