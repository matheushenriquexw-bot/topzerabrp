import { useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
export function useSignOut() {
 const qc = useQueryClient(); const nav = useNavigate();
 return async () => {
  await qc.cancelQueries(); qc.clear();
  const { error } = await supabase.auth.signOut();
  if (error) { toast.error("Não foi possível sair. Tente novamente."); return; }
  await nav({ to: "/auth", replace: true });
 };
}
