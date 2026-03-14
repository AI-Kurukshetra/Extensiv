"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export const createQuickOrderAction = async (formData: FormData) => {
  const orderNumber = getString(formData, "order_number");
  const warehouseId = getString(formData, "warehouse_id");
  const clientId = getString(formData, "client_id");
  const requiredShipDate = getString(formData, "required_ship_date");

  if (!orderNumber || !warehouseId || !clientId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("orders").insert({
    order_number: orderNumber,
    warehouse_id: warehouseId,
    client_id: clientId,
    status: "draft",
    required_ship_date: requiredShipDate || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/orders");
};

export const updateDashboardOrderStatusAction = async (formData: FormData) => {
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

  revalidatePath("/dashboard");
  revalidatePath("/orders");
};

export const updateDashboardReceiptStatusAction = async (formData: FormData) => {
  const receiptId = getString(formData, "receipt_id");
  const status = getString(formData, "status");
  if (!receiptId || !status) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const updatePayload: { status: string; received_at?: string | null } = { status };
  if (status === "received") {
    updatePayload.received_at = new Date().toISOString();
  }

  const { error } = await supabase.from("receipts").update(updatePayload).eq("id", receiptId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/receiving");
};
