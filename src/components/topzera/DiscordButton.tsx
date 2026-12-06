import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
export function DiscordButton({ label = "Entrar com Discord", className = "" }: { label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  async function login() {
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({ provider: "discord", options: {
      redirectTo: `${window.location.origin}/auth/callback`, scopes: "identify email", queryParams: { prompt: "consent" },
    } });
    if (error) { toast.error(error.message); setBusy(false); }
  }
  return <Button className={className} onClick={login} disabled={busy}>
    {busy ? <Loader2 className="animate-spin" /> : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.7 5.2a18 18 0 0 0-4.4-1.4l-.5 1a16.8 16.8 0 0 0-5.6 0l-.5-1a18 18 0 0 0-4.4 1.4C1.5 9.3.7 13.2 1.1 17a18 18 0 0 0 5.4 2.7l1.1-1.8-1.7-.8.4-.3a13 13 0 0 0 11.4 0l.4.3-1.7.8 1.1 1.8a18 18 0 0 0 5.4-2.7c.5-4.4-.8-8.2-3.2-11.8ZM8.5 14.7c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Zm7 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2Z" /></svg>}
    {label}
  </Button>;
}
