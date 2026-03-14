"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const createReceiptAction = async (formData: FormData) => {
  const receiptNumber = getString(formData, "receipt_number");
  const warehouseId = getString(formData, "warehouse_id");
  const clientId = getString(formData, "client_id");
  const status = getString(formData, "status") || "draft";
  const notes = getString(formData, "notes");

  if (!receiptNumber || !warehouseId || !clientId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("receipts").insert({
    receipt_number: receiptNumber,
    warehouse_id: warehouseId,
    client_id: clientId,
    status,
    notes: notes || null,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/receiving");
};

export const addReceiptItemAction = async (formData: FormData) => {
  const receiptId = getString(formData, "receipt_id");
  const productId = getString(formData, "product_id");
  const locationId = getString(formData, "location_id");
  const expectedQty = getNumber(formData, "expected_qty");
  const receivedQty = getNumber(formData, "received_qty");

  if (!receiptId || !productId || !locationId || Number.isNaN(expectedQty) || Number.isNaN(receivedQty)) {
    return;
  }

  const supabase = createSupabaseServerClient();

  const { data: receipt, error: receiptError } = await supabase
    .from("receipts")
    .select("id, warehouse_id, expected_total_qty, received_total_qty")
    .eq("id", receiptId)
    .single();

  if (receiptError || !receipt) {
    throw new Error(receiptError?.message || "Receipt not found.");
  }

  const { data: lastLine, error: lastLineError } = await supabase
    .from("receipt_items")
    .select("line_no")
    .eq("receipt_id", receiptId)
    .order("line_no", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (lastLineError) {
    throw new Error(lastLineError.message);
  }

  const lineNo = (lastLine?.line_no ?? 0) + 1;

  const { error: itemError } = await supabase.from("receipt_items").insert({
    receipt_id: receiptId,
    line_no: lineNo,
    product_id: productId,
    location_id: locationId,
    expected_qty: expectedQty,
    received_qty: receivedQty,
  });

  if (itemError) {
    throw new Error(itemError.message);
  }

  const { data: existingInventory, error: inventoryFetchError } = await supabase
    .from("inventory")
    .select("id, quantity_on_hand")
    .eq("warehouse_id", receipt.warehouse_id)
    .eq("location_id", locationId)
    .eq("product_id", productId)
    .eq("lot_no", "")
    .maybeSingle();

  if (inventoryFetchError) {
    throw new Error(inventoryFetchError.message);
  }

  if (existingInventory) {
    const { error: updateInventoryError } = await supabase
      .from("inventory")
      .update({
        quantity_on_hand: Number(existingInventory.quantity_on_hand) + receivedQty,
      })
      .eq("id", existingInventory.id);

    if (updateInventoryError) {
      throw new Error(updateInventoryError.message);
    }
  } else {
    const { error: insertInventoryError } = await supabase.from("inventory").insert({
      warehouse_id: receipt.warehouse_id,
      location_id: locationId,
      product_id: productId,
      lot_no: "",
      quantity_on_hand: receivedQty,
      quantity_reserved: 0,
      quantity_damaged: 0,
    });

    if (insertInventoryError) {
      throw new Error(insertInventoryError.message);
    }
  }

  const { error: updateReceiptError } = await supabase
    .from("receipts")
    .update({
      expected_total_qty: Number(receipt.expected_total_qty) + expectedQty,
      received_total_qty: Number(receipt.received_total_qty) + receivedQty,
    })
    .eq("id", receiptId);

  if (updateReceiptError) {
    throw new Error(updateReceiptError.message);
  }

  revalidatePath("/receiving");
  revalidatePath("/inventory");
};
