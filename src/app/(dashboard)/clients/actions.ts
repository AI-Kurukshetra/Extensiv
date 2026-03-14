"use server";

import { revalidatePath } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const getString = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();

export const createClientAction = async (formData: FormData) => {
  const code = getString(formData, "code");
  const name = getString(formData, "name");
  const contactName = getString(formData, "contact_name");
  const contactEmail = getString(formData, "contact_email");
  const contactPhone = getString(formData, "contact_phone");

  if (!code || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("clients").insert({
    code,
    name,
    contact_name: contactName || null,
    contact_email: contactEmail || null,
    contact_phone: contactPhone || null,
    is_active: true,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/clients");
  revalidatePath("/products");
  revalidatePath("/dashboard");
};

export const updateClientAction = async (formData: FormData) => {
  const clientId = getString(formData, "client_id");
  const code = getString(formData, "code");
  const name = getString(formData, "name");
  const contactName = getString(formData, "contact_name");
  const contactEmail = getString(formData, "contact_email");
  const contactPhone = getString(formData, "contact_phone");
  const isActive = getString(formData, "is_active") === "true";

  if (!clientId || !code || !name) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase
    .from("clients")
    .update({
      code,
      name,
      contact_name: contactName || null,
      contact_email: contactEmail || null,
      contact_phone: contactPhone || null,
      is_active: isActive,
    })
    .eq("id", clientId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/clients");
  revalidatePath("/products");
  revalidatePath("/dashboard");
};

export const deleteClientAction = async (formData: FormData) => {
  const clientId = getString(formData, "client_id");
  if (!clientId) {
    return;
  }

  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from("clients").delete().eq("id", clientId);
  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/clients");
  revalidatePath("/products");
  revalidatePath("/dashboard");
};
