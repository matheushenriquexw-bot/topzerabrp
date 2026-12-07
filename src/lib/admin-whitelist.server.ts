import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { whitelistState } from "./store-rules";

// The authenticated client enforces RLS, and every action revalidates the admin role.
export async function manageWhitelist(db: SupabaseClient<Database>, userId: string, action: "block" | "unblock" | "delete", id: number) {
  const role = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (role.error || !role.data) throw new Error("Acesso negado");
  const table = db.from("cloud_whitelist");
  const query = action === "delete" ? table.delete() : table.update(whitelistState(action));
  const result = await query.eq("id", id).select("id").single();
  if (result.error) throw new Error(result.error.message);
  return { ok: true };
}
