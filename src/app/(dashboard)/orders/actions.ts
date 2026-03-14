"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const createOrderAction = async (formData: FormData) => {
  const orderNumber = getString(formData, "order_number");
  const warehouseId = getString(formData, "warehouse_id");
  const clientId = getString(formData, "client_id");
  const orderDate = getString(formData, "order_date");
  const requiredShipDate = getString(formData, "required_ship_date");
  const notes = getString(formData, "notes");

  if (!orderNumber || !warehouseId || !clientId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("orders").insert({
    order_number: orderNumber,
    warehouse_id: warehouseId,
    client_id: clientId,
    order_date: orderDate || undefined,
    required_ship_date: requiredShipDate || null,
    notes: notes || null,
    status: "draft",
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/orders");
};

export const addOrderItemAction = async (formData: FormData) => {
  const orderId = getString(formData, "order_id");
  const productId = getString(formData, "product_id");
  const orderedQty = getNumber(formData, "ordered_qty");

  if (!orderId || !productId || Number.isNaN(orderedQty)) {
    return;
  }

  const supabase = createSupabaseServerClient();

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, total_order_qty")
    .eq("id", orderId)
    .single();
  if (orderError || !order) {
    throw new Error(orderError?.message || "Order not found.");
  }

  const { data: lastLine, error: lastLineError } = await supabase
    .from("order_items")
    .select("line_no")
    .eq("order_id", orderId)
    .order("line_no", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (lastLineError) {
    throw new Error(lastLineError.message);
  }

  const lineNo = (lastLine?.line_no ?? 0) + 1;
  const { error: insertItemError } = await supabase.from("order_items").insert({
    order_id: orderId,
    line_no: lineNo,
    product_id: productId,
    ordered_qty: orderedQty,
  });
  if (insertItemError) {
    throw new Error(insertItemError.message);
  }

  const { error: updateOrderError } = await supabase
    .from("orders")
    .update({ total_order_qty: Number(order.total_order_qty) + orderedQty })
    .eq("id", orderId);
  if (updateOrderError) {
    throw new Error(updateOrderError.message);
  }

  revalidatePath("/orders");
};

export const updateOrderStatusAction = async (formData: FormData) => {
  const orderId = getString(formData, "order_id");
  const status = getString(formData, "status");
  if (!orderId || !status) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("orders").update({ status }).eq("id", orderId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/orders");
};
