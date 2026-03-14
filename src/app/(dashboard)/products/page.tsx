import { SubmitButton } from "@/components/workflows/SubmitButton";
import { WorkflowCard } from "@/components/workflows/WorkflowCard";
import type { Database } from "@/db/database.types";
import { createSupabaseServerClient } from "@/lib/supabaseServer";
import { createProductAction, deleteProductAction, updateProductAction } from "@/app/(dashboard)/products/actions";

export default async function ProductsPage() {
  const supabase = createSupabaseServerClient();

  const [{ data: products, error: productsError }, { data: clients, error: clientsError }] = await Promise.all([
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false })
      .returns<Database["public"]["Tables"]["products"]["Row"][]>(),
    supabase
      .from("clients")
      .select("id, code, name")
      .order("name", { ascending: true })
      .returns<Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[]>(),
  ]);

  if (productsError || clientsError) {
    throw new Error(productsError?.message || clientsError?.message);
  }

  const productRows: Database["public"]["Tables"]["products"]["Row"][] = products ?? [];
  const clientRows: Pick<Database["public"]["Tables"]["clients"]["Row"], "id" | "code" | "name">[] = clients ?? [];
  const clientMap = new Map(clientRows.map((client) => [client.id, `${client.code} - ${client.name}`]));

  return (
    <div className="space-y-6">
      <section className="module-hero glass-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.22em] text-sky-600">Warehouse Workflows</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900">Products</h1>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">Create, update, and remove SKUs linked to clients.</p>
      </section>

      <WorkflowCard title="Product List" description="Live data from Supabase products table.">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-left text-slate-600">
                <th className="px-3 py-2">SKU</th>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Client</th>
                <th className="px-3 py-2">UOM</th>
                <th className="px-3 py-2">Active</th>
                <th className="px-3 py-2">Created</th>
              </tr>
            </thead>
            <tbody>
              {productRows.map((product) => (
                <tr key={product.id} className="border-b border-slate-100">
                  <td className="px-3 py-2">{product.sku}</td>
                  <td className="px-3 py-2">{product.name}</td>
                  <td className="px-3 py-2">{clientMap.get(product.client_id) ?? product.client_id}</td>
                  <td className="px-3 py-2 uppercase">{product.uom}</td>
                  <td className="px-3 py-2">{product.is_active ? "Yes" : "No"}</td>
                  <td className="px-3 py-2">{new Date(product.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WorkflowCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <WorkflowCard title="Create Product">
          <form action={createProductAction} className="space-y-3">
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
              name="sku"
              required
              placeholder="SKU"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="name"
              required
              placeholder="Product name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="description"
              placeholder="Description"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="uom"
              placeholder="UOM (ea, box)"
              defaultValue="ea"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="barcode"
              placeholder="Barcode"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <SubmitButton label="Create Product" pendingLabel="Creating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Update Product">
          <form action={updateProductAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Product</span>
              <select name="product_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select product</option>
                {productRows.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} - {product.name}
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
            <input
              name="sku"
              required
              placeholder="Updated SKU"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="name"
              required
              placeholder="Updated product name"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="description"
              placeholder="Description"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="uom"
              placeholder="UOM"
              defaultValue="ea"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              name="barcode"
              placeholder="Barcode"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <select name="is_active" defaultValue="true" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <SubmitButton label="Update Product" pendingLabel="Updating..." />
          </form>
        </WorkflowCard>

        <WorkflowCard title="Delete Product">
          <form action={deleteProductAction} className="space-y-3">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-700">Product</span>
              <select name="product_id" required className="w-full rounded-lg border border-slate-200 px-3 py-2">
                <option value="">Select product</option>
                {productRows.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.sku} - {product.name}
                  </option>
                ))}
              </select>
            </label>
            <SubmitButton label="Delete Product" pendingLabel="Deleting..." />
          </form>
        </WorkflowCard>
      </div>
    </div>
  );
}
