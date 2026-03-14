"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const adjustInventoryQuantityAction = async (formData: FormData) => {
  const inventoryId = getString(formData, "inventory_id");
  const adjustment = getNumber(formData, "adjustment_qty");

  if (!inventoryId || Number.isNaN(adjustment)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { data: row, error: fetchError } = await supabase
    .from("inventory")
    .select("id, quantity_on_hand")
    .eq("id", inventoryId)
    .single();

  if (fetchError || !row) {
    throw new Error(fetchError?.message || "Inventory record not found.");
  }

  const nextQuantity = Math.max(0, Number(row.quantity_on_hand) + adjustment);
  const { error: updateError } = await supabase
    .from("inventory")
    .update({ quantity_on_hand: nextQuantity })
    .eq("id", inventoryId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  revalidatePath("/inventory");
};
