"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const getNumber = (formData: FormData, key: string) => Number(getString(formData, key) || 0);

export const createLocationAction = async (formData: FormData) => {
  const warehouseId = getString(formData, "warehouse_id");
  const code = getString(formData, "code");
  const zone = getString(formData, "zone");
  const aisle = getString(formData, "aisle");
  const rack = getString(formData, "rack");
  const bin = getString(formData, "bin");
  const capacityQty = getNumber(formData, "capacity_qty");

  if (!warehouseId || !code || Number.isNaN(capacityQty)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("locations").insert({
    warehouse_id: warehouseId,
    code,
    zone: zone || null,
    aisle: aisle || null,
    rack: rack || null,
    bin: bin || null,
    capacity_qty: capacityQty,
    is_active: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/locations");
  revalidatePath("/dashboard");
};

export const updateLocationAction = async (formData: FormData) => {
  const locationId = getString(formData, "location_id");
  const warehouseId = getString(formData, "warehouse_id");
  const code = getString(formData, "code");
  const zone = getString(formData, "zone");
  const aisle = getString(formData, "aisle");
  const rack = getString(formData, "rack");
  const bin = getString(formData, "bin");
  const capacityQty = getNumber(formData, "capacity_qty");
  const isActive = getString(formData, "is_active") === "true";

  if (!locationId || !warehouseId || !code || Number.isNaN(capacityQty)) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("locations")
    .update({
      warehouse_id: warehouseId,
      code,
      zone: zone || null,
      aisle: aisle || null,
      rack: rack || null,
      bin: bin || null,
      capacity_qty: capacityQty,
      is_active: isActive,
    })
    .eq("id", locationId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/locations");
  revalidatePath("/dashboard");
};

export const deleteLocationAction = async (formData: FormData) => {
  const locationId = getString(formData, "location_id");
  if (!locationId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("locations").delete().eq("id", locationId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/locations");
  revalidatePath("/dashboard");
};
