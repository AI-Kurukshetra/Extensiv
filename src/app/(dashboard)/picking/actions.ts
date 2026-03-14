"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const generatePickTaskAction = async (formData: FormData) => {
  const orderItemId = getString(formData, "order_item_id");
  const warehouseId = getString(formData, "warehouse_id");
  const locationId = getString(formData, "location_id");
  const quantityToPick = getNumber(formData, "quantity_to_pick");
  const priority = getNumber(formData, "priority");

  if (!orderItemId || !warehouseId || !locationId || Number.isNaN(quantityToPick) || Number.isNaN(priority)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("pick_tasks").insert({
    order_item_id: orderItemId,
    warehouse_id: warehouseId,
    location_id: locationId,
    quantity_to_pick: quantityToPick,
    priority,
    status: "pending",
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/picking");
};

export const markPickedAction = async (formData: FormData) => {
  const pickTaskId = getString(formData, "pick_task_id");
  const quantityPicked = getNumber(formData, "quantity_picked");

  if (!pickTaskId || Number.isNaN(quantityPicked)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { data: pickTask, error: fetchError } = await supabase
    .from("pick_tasks")
    .select("id, quantity_to_pick, order_item_id")
    .eq("id", pickTaskId)
    .single();

  if (fetchError || !pickTask) {
    throw new Error(fetchError?.message || "Pick task not found.");
  }

  const targetPickQty = Math.min(quantityPicked, Number(pickTask.quantity_to_pick));
  const isCompleted = targetPickQty >= Number(pickTask.quantity_to_pick);

  const { error: updateTaskError } = await supabase
    .from("pick_tasks")
    .update({
      quantity_picked: targetPickQty,
      status: isCompleted ? "completed" : "in_progress",
      completed_at: isCompleted ? new Date().toISOString() : null,
    })
    .eq("id", pickTaskId);

  if (updateTaskError) {
    throw new Error(updateTaskError.message);
  }

  const { data: orderItem, error: orderItemError } = await supabase
    .from("order_items")
    .select("id, allocated_qty")
    .eq("id", pickTask.order_item_id)
    .single();

  if (!orderItemError && orderItem) {
    await supabase
      .from("order_items")
      .update({
        allocated_qty: Math.max(Number(orderItem.allocated_qty), targetPickQty),
      })
      .eq("id", orderItem.id);
  }

  revalidatePath("/picking");
  revalidatePath("/orders");
};
