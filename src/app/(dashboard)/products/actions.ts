"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export const createProductAction = async (formData: FormData) => {
  const clientId = getString(formData, "client_id");
  const sku = getString(formData, "sku");
  const name = getString(formData, "name");
  const description = getString(formData, "description");
  const uom = getString(formData, "uom") || "ea";
  const barcode = getString(formData, "barcode");

  if (!clientId || !sku || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("products").insert({
    client_id: clientId,
    sku,
    name,
    description: description || null,
    uom,
    barcode: barcode || null,
    is_active: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/products");
};

export const updateProductAction = async (formData: FormData) => {
  const productId = getString(formData, "product_id");
  const clientId = getString(formData, "client_id");
  const sku = getString(formData, "sku");
  const name = getString(formData, "name");
  const description = getString(formData, "description");
  const uom = getString(formData, "uom") || "ea";
  const barcode = getString(formData, "barcode");
  const isActive = getString(formData, "is_active") === "true";

  if (!productId || !clientId || !sku || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("products")
    .update({
      client_id: clientId,
      sku,
      name,
      description: description || null,
      uom,
      barcode: barcode || null,
      is_active: isActive,
    })
    .eq("id", productId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/products");
};

export const deleteProductAction = async (formData: FormData) => {
  const productId = getString(formData, "product_id");
  if (!productId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/products");
};
