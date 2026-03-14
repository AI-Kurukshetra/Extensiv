import type { CrudModuleConfig } from "@/types/crud";

const statusOptions = ["Active", "Pending", "Hold", "Closed"];

const defineModule = (config: CrudModuleConfig): CrudModuleConfig => config;

export const moduleConfigs: Record<string, CrudModuleConfig> = {
  dashboard: defineModule({
    slug: "dashboard",
    title: "Operations Dashboard",
    description: "Track core warehouse tasks and update operational widgets.",
    listColumns: ["name", "owner", "status"],
    fields: [
      { name: "name", label: "Widget Name", type: "text", required: true },
      { name: "owner", label: "Owner", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "dash-1", name: "Inbound Throughput", owner: "Ops Team", status: "Active" },
      { id: "dash-2", name: "Cycle Count SLA", owner: "Inventory Control", status: "Pending" },
    ],
  }),
  warehouses: defineModule({
    slug: "warehouses",
    title: "Warehouses",
    description: "Manage all active facilities and their operating status.",
    listColumns: ["name", "city", "status"],
    fields: [
      { name: "name", label: "Warehouse Name", type: "text", required: true },
      { name: "city", label: "City", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "wh-1", name: "North Fulfillment Center", city: "Austin", status: "Active" },
      { id: "wh-2", name: "East Distribution Hub", city: "Atlanta", status: "Pending" },
    ],
  }),
  clients: defineModule({
    slug: "clients",
    title: "Clients",
    description: "Maintain client accounts and onboarding state.",
    listColumns: ["name", "email", "status"],
    fields: [
      { name: "name", label: "Client Name", type: "text", required: true },
      { name: "email", label: "Contact Email", type: "email", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "cl-1", name: "Acme Retail", email: "ops@acmeretail.com", status: "Active" },
      { id: "cl-2", name: "Bolt Commerce", email: "support@boltco.com", status: "Pending" },
    ],
  }),
  products: defineModule({
    slug: "products",
    title: "Products",
    description: "Create and update SKU definitions.",
    listColumns: ["sku", "name", "status"],
    fields: [
      { name: "sku", label: "SKU", type: "text", required: true },
      { name: "name", label: "Product Name", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "pr-1", sku: "A-1001", name: "Packing Tape", status: "Active" },
      { id: "pr-2", sku: "B-3020", name: "Shipping Label Roll", status: "Active" },
    ],
  }),
  locations: defineModule({
    slug: "locations",
    title: "Locations",
    description: "Track location bins, aisles, and slot states.",
    listColumns: ["code", "zone", "status"],
    fields: [
      { name: "code", label: "Location Code", type: "text", required: true },
      { name: "zone", label: "Zone", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "lo-1", code: "A-01-01", zone: "Ambient", status: "Active" },
      { id: "lo-2", code: "B-04-07", zone: "Bulk", status: "Hold" },
    ],
  }),
  inventory: defineModule({
    slug: "inventory",
    title: "Inventory",
    description: "Record quantity updates and inventory health.",
    listColumns: ["sku", "quantity", "status"],
    fields: [
      { name: "sku", label: "SKU", type: "text", required: true },
      { name: "quantity", label: "Quantity", type: "number", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "in-1", sku: "A-1001", quantity: 1200, status: "Active" },
      { id: "in-2", sku: "B-3020", quantity: 240, status: "Pending" },
    ],
  }),
  receiving: defineModule({
    slug: "receiving",
    title: "Receiving",
    description: "Create inbound receiving tasks and inspection states.",
    listColumns: ["reference", "eta", "status"],
    fields: [
      { name: "reference", label: "ASN / PO Reference", type: "text", required: true },
      { name: "eta", label: "ETA", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "rcv-1", reference: "ASN-5482", eta: "2026-03-16", status: "Active" },
      { id: "rcv-2", reference: "PO-9941", eta: "2026-03-19", status: "Pending" },
    ],
  }),
  orders: defineModule({
    slug: "orders",
    title: "Orders",
    description: "Manage outbound order queue and exception states.",
    listColumns: ["order_no", "client", "status"],
    fields: [
      { name: "order_no", label: "Order Number", type: "text", required: true },
      { name: "client", label: "Client", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "ord-1", order_no: "SO-7781", client: "Acme Retail", status: "Active" },
      { id: "ord-2", order_no: "SO-7782", client: "Bolt Commerce", status: "Pending" },
    ],
  }),
  picking: defineModule({
    slug: "picking",
    title: "Picking",
    description: "Maintain picking waves and picker assignments.",
    listColumns: ["wave", "assigned_to", "status"],
    fields: [
      { name: "wave", label: "Wave", type: "text", required: true },
      { name: "assigned_to", label: "Assigned To", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "pk-1", wave: "W-2401", assigned_to: "Maya", status: "Active" },
      { id: "pk-2", wave: "W-2402", assigned_to: "Arun", status: "Pending" },
    ],
  }),
  shipments: defineModule({
    slug: "shipments",
    title: "Shipments",
    description: "Build shipment manifests and update dispatch status.",
    listColumns: ["shipment_no", "carrier", "status"],
    fields: [
      { name: "shipment_no", label: "Shipment Number", type: "text", required: true },
      { name: "carrier", label: "Carrier", type: "text", required: true },
      { name: "status", label: "Status", type: "select", options: statusOptions, required: true },
    ],
    sampleItems: [
      { id: "sh-1", shipment_no: "SH-11001", carrier: "DHL", status: "Active" },
      { id: "sh-2", shipment_no: "SH-11002", carrier: "FedEx", status: "Pending" },
    ],
  }),
};
