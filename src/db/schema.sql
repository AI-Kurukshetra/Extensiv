create extension if not exists pgcrypto;

create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  postal_code text,
  country text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  sku text not null,
  name text not null,
  description text,
  uom text not null default 'ea',
  barcode text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint uq_products_client_sku unique (client_id, sku)
);

create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  code text not null,
  zone text,
  aisle text,
  rack text,
  bin text,
  capacity_qty numeric(14,2) not null default 0 check (capacity_qty >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint uq_locations_warehouse_code unique (warehouse_id, code)
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  lot_no text not null default '',
  quantity_on_hand numeric(14,2) not null default 0 check (quantity_on_hand >= 0),
  quantity_reserved numeric(14,2) not null default 0 check (quantity_reserved >= 0),
  quantity_damaged numeric(14,2) not null default 0 check (quantity_damaged >= 0),
  quantity_available numeric(14,2) generated always as
    (quantity_on_hand - quantity_reserved - quantity_damaged) stored,
  created_at timestamptz not null default now(),
  constraint chk_inventory_reserved_lte_on_hand check (quantity_reserved <= quantity_on_hand),
  constraint uq_inventory_unique_slot unique (warehouse_id, location_id, product_id, lot_no)
);

create table if not exists public.receipts (
  id uuid primary key default gen_random_uuid(),
  receipt_number text not null unique,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft', 'in_progress', 'received', 'cancelled')),
  expected_total_qty numeric(14,2) not null default 0 check (expected_total_qty >= 0),
  received_total_qty numeric(14,2) not null default 0 check (received_total_qty >= 0),
  received_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.receipt_items (
  id uuid primary key default gen_random_uuid(),
  receipt_id uuid not null references public.receipts(id) on delete cascade,
  line_no integer not null check (line_no > 0),
  product_id uuid not null references public.products(id) on delete restrict,
  location_id uuid references public.locations(id) on delete set null,
  expected_qty numeric(14,2) not null default 0 check (expected_qty >= 0),
  received_qty numeric(14,2) not null default 0 check (received_qty >= 0),
  created_at timestamptz not null default now(),
  constraint uq_receipt_items_receipt_line unique (receipt_id, line_no),
  constraint chk_receipt_items_received_lte_expected check (received_qty <= expected_qty)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  status text not null default 'draft'
    check (status in ('draft', 'allocated', 'picking', 'packed', 'shipped', 'cancelled')),
  order_date date not null default current_date,
  required_ship_date date,
  total_order_qty numeric(14,2) not null default 0 check (total_order_qty >= 0),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  line_no integer not null check (line_no > 0),
  product_id uuid not null references public.products(id) on delete restrict,
  ordered_qty numeric(14,2) not null default 0 check (ordered_qty >= 0),
  allocated_qty numeric(14,2) not null default 0 check (allocated_qty >= 0),
  shipped_qty numeric(14,2) not null default 0 check (shipped_qty >= 0),
  created_at timestamptz not null default now(),
  constraint uq_order_items_order_line unique (order_id, line_no),
  constraint chk_order_items_allocated_lte_ordered check (allocated_qty <= ordered_qty),
  constraint chk_order_items_shipped_lte_ordered check (shipped_qty <= ordered_qty)
);

create table if not exists public.pick_tasks (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null references public.order_items(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  location_id uuid not null references public.locations(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'completed', 'cancelled')),
  priority integer not null default 100,
  quantity_to_pick numeric(14,2) not null default 0 check (quantity_to_pick >= 0),
  quantity_picked numeric(14,2) not null default 0 check (quantity_picked >= 0),
  assigned_to uuid,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chk_pick_tasks_picked_lte_to_pick check (quantity_picked <= quantity_to_pick)
);

create table if not exists public.shipments (
  id uuid primary key default gen_random_uuid(),
  shipment_number text not null unique,
  order_id uuid not null references public.orders(id) on delete restrict,
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  status text not null default 'pending'
    check (status in ('pending', 'shipped', 'delivered', 'cancelled')),
  carrier text,
  tracking_number text,
  total_shipped_qty numeric(14,2) not null default 0 check (total_shipped_qty >= 0),
  shipped_at timestamptz,
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  constraint chk_shipments_delivery_after_ship
    check (delivered_at is null or shipped_at is null or delivered_at >= shipped_at)
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_client_id on public.products(client_id);
create index if not exists idx_locations_warehouse_id on public.locations(warehouse_id);
create index if not exists idx_inventory_warehouse_id on public.inventory(warehouse_id);
create index if not exists idx_inventory_location_id on public.inventory(location_id);
create index if not exists idx_inventory_product_id on public.inventory(product_id);
create index if not exists idx_receipts_warehouse_id on public.receipts(warehouse_id);
create index if not exists idx_receipts_client_id on public.receipts(client_id);
create index if not exists idx_receipts_status on public.receipts(status);
create index if not exists idx_receipt_items_receipt_id on public.receipt_items(receipt_id);
create index if not exists idx_receipt_items_product_id on public.receipt_items(product_id);
create index if not exists idx_orders_warehouse_id on public.orders(warehouse_id);
create index if not exists idx_orders_client_id on public.orders(client_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_order_items_product_id on public.order_items(product_id);
create index if not exists idx_pick_tasks_order_item_id on public.pick_tasks(order_item_id);
create index if not exists idx_pick_tasks_warehouse_id on public.pick_tasks(warehouse_id);
create index if not exists idx_pick_tasks_status on public.pick_tasks(status);
create index if not exists idx_shipments_order_id on public.shipments(order_id);
create index if not exists idx_shipments_status on public.shipments(status);

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

alter table public.warehouses enable row level security;
alter table public.clients enable row level security;
alter table public.products enable row level security;
alter table public.locations enable row level security;
alter table public.inventory enable row level security;
alter table public.receipts enable row level security;
alter table public.receipt_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.pick_tasks enable row level security;
alter table public.shipments enable row level security;
alter table public.profiles enable row level security;

drop policy if exists warehouses_authenticated_all on public.warehouses;
create policy warehouses_authenticated_all on public.warehouses
for all to authenticated using (true) with check (true);

drop policy if exists clients_authenticated_all on public.clients;
create policy clients_authenticated_all on public.clients
for all to authenticated using (true) with check (true);

drop policy if exists products_authenticated_all on public.products;
create policy products_authenticated_all on public.products
for all to authenticated using (true) with check (true);

drop policy if exists locations_authenticated_all on public.locations;
create policy locations_authenticated_all on public.locations
for all to authenticated using (true) with check (true);

drop policy if exists inventory_authenticated_all on public.inventory;
create policy inventory_authenticated_all on public.inventory
for all to authenticated using (true) with check (true);

drop policy if exists receipts_authenticated_all on public.receipts;
create policy receipts_authenticated_all on public.receipts
for all to authenticated using (true) with check (true);

drop policy if exists receipt_items_authenticated_all on public.receipt_items;
create policy receipt_items_authenticated_all on public.receipt_items
for all to authenticated using (true) with check (true);

drop policy if exists orders_authenticated_all on public.orders;
create policy orders_authenticated_all on public.orders
for all to authenticated using (true) with check (true);

drop policy if exists order_items_authenticated_all on public.order_items;
create policy order_items_authenticated_all on public.order_items
for all to authenticated using (true) with check (true);

drop policy if exists pick_tasks_authenticated_all on public.pick_tasks;
create policy pick_tasks_authenticated_all on public.pick_tasks
for all to authenticated using (true) with check (true);

drop policy if exists shipments_authenticated_all on public.shipments;
create policy shipments_authenticated_all on public.shipments
for all to authenticated using (true) with check (true);

drop policy if exists profiles_authenticated_all on public.profiles;
create policy profiles_authenticated_all on public.profiles
for all to authenticated using (true) with check (true);
