"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const createShipmentAction = async (formData: FormData) => {
  const shipmentNumber = getString(formData, "shipment_number");
  const orderId = getString(formData, "order_id");
  const warehouseId = getString(formData, "warehouse_id");
  const clientId = getString(formData, "client_id");
  const totalShippedQty = getNumber(formData, "total_shipped_qty");

  if (!shipmentNumber || !orderId || !warehouseId || !clientId || Number.isNaN(totalShippedQty)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("shipments").insert({
    shipment_number: shipmentNumber,
    order_id: orderId,
    warehouse_id: warehouseId,
    client_id: clientId,
    total_shipped_qty: totalShippedQty,
    status: "pending",
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/shipments");
};

export const updateShipmentCarrierAction = async (formData: FormData) => {
  const shipmentId = getString(formData, "shipment_id");
  const carrier = getString(formData, "carrier");
  const trackingNumber = getString(formData, "tracking_number");
  const status = getString(formData, "status");

  if (!shipmentId || !status) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const updatePayload: {
    carrier: string | null;
    tracking_number: string | null;
    status: string;
    shipped_at?: string | null;
    delivered_at?: string | null;
  } = {
    carrier: carrier || null,
    tracking_number: trackingNumber || null,
    status,
  };

  if (status === "shipped") {
    updatePayload.shipped_at = new Date().toISOString();
  }

  if (status === "delivered") {
    const now = new Date().toISOString();
    updatePayload.shipped_at = now;
    updatePayload.delivered_at = now;
  }

  const { data: shipment, error: shipmentFetchError } = await supabase
    .from("shipments")
    .select("id, order_id")
    .eq("id", shipmentId)
    .single();
  if (shipmentFetchError || !shipment) {
    throw new Error(shipmentFetchError?.message || "Shipment not found.");
  }

  const { error: updateError } = await supabase.from("shipments").update(updatePayload).eq("id", shipmentId);
  if (updateError) {
    throw new Error(updateError.message);
  }

  if (status === "shipped" || status === "delivered") {
    await supabase.from("orders").update({ status: "shipped" }).eq("id", shipment.order_id);
  }

  revalidatePath("/shipments");
  revalidatePath("/orders");
};
