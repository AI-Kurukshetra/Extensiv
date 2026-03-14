import { getSupabaseClient } from "@/lib/supabaseClient";

export const checkSupabaseConnection = async () => {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("profiles").select("id").limit(1);
  return { ok: !error, error };
};
