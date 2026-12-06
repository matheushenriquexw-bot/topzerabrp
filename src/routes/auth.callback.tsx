import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { syncDiscordProfile } from "@/lib/discord.functions";
import { pageHead } from "@/lib/seo";
import { DiscordButton } from "@/components/topzera/DiscordButton";
export const Route = createFileRoute("/auth/callback")({ head: () => pageHead("Conectar Discord", "Autorização segura da conta Discord no Topzera."), component: Callback });
function Callback() {
 const nav = useNavigate(); const qc = useQueryClient(); const sync = useServerFn(syncDiscordProfile);
 const [error, setError] = useState("");
 useEffect(() => { let cancelled = false;
  async function finish() {
   try {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const failure = params.get("error_description") || new URLSearchParams(window.location.search).get("error_description");
    if (failure) throw new Error("A autorização foi recusada. Tente conectar o Discord novamente.");
    const { data, error: authError } = await supabase.auth.getUser();
    if (authError || !data.user) throw new Error("Não foi possível confirmar sua conta Discord.");
    const { data: session } = await supabase.auth.getSession();
    if (!session.session?.provider_token) throw new Error("Entre novamente para atualizar a foto do Discord.");
    await sync({ data: { providerToken: session.session.provider_token } });
    if (cancelled) return;
    window.history.replaceState({}, "", "/auth/callback");
    await qc.invalidateQueries(); await nav({ to: "/conta", replace: true });
   } catch (e) { if (!cancelled) setError(e instanceof Error ? e.message : "Não foi possível conectar."); }
  }
  void finish(); return () => { cancelled = true; };
 }, [nav, qc, sync]);
 return <main className="grid min-h-screen place-items-center px-5"><div className="max-w-md text-center">
 <h1 className="text-4xl">Conectar Discord</h1>{error ? <><p className="my-5 text-destructive">{error}</p><DiscordButton /></> : <Loader2 aria-label="Conectando" className="mx-auto mt-6 animate-spin" />}
 </div></main>;
}
