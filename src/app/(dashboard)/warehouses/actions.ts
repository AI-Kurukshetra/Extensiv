"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export const createWarehouseAction = async (formData: FormData) => {
  const code = getString(formData, "code");
  const name = getString(formData, "name");
  const addressLine1 = getString(formData, "address_line1");
  const addressLine2 = getString(formData, "address_line2");
  const city = getString(formData, "city");
  const state = getString(formData, "state");
  const postalCode = getString(formData, "postal_code");
  const country = getString(formData, "country");

  if (!code || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("warehouses").insert({
    code,
    name,
    address_line1: addressLine1 || null,
    address_line2: addressLine2 || null,
    city: city || null,
    state: state || null,
    postal_code: postalCode || null,
    country: country || null,
    is_active: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/warehouses");
  revalidatePath("/dashboard");
};

export const updateWarehouseAction = async (formData: FormData) => {
  const warehouseId = getString(formData, "warehouse_id");
  const code = getString(formData, "code");
  const name = getString(formData, "name");
  const addressLine1 = getString(formData, "address_line1");
  const addressLine2 = getString(formData, "address_line2");
  const city = getString(formData, "city");
  const state = getString(formData, "state");
  const postalCode = getString(formData, "postal_code");
  const country = getString(formData, "country");
  const isActive = getString(formData, "is_active") === "true";

  if (!warehouseId || !code || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("warehouses")
    .update({
      code,
      name,
      address_line1: addressLine1 || null,
      address_line2: addressLine2 || null,
      city: city || null,
      state: state || null,
      postal_code: postalCode || null,
      country: country || null,
      is_active: isActive,
    })
    .eq("id", warehouseId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/warehouses");
  revalidatePath("/dashboard");
};

export const deleteWarehouseAction = async (formData: FormData) => {
  const warehouseId = getString(formData, "warehouse_id");
  if (!warehouseId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("warehouses").delete().eq("id", warehouseId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/warehouses");
  revalidatePath("/dashboard");
};
