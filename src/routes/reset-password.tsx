import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Nova senha", "Defina uma nova senha para sua conta Topzera."),
  component: Reset,
});
function Reset() {
  const nav = useNavigate();
  const [recovery, setRecovery] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setRecovery(
      new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery" ||
        new URLSearchParams(window.location.search).get("type") === "recovery",
    );
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!recovery) {
      toast.error("Abra o link de recuperação recebido por e-mail.");
      return;
    }
    setBusy(true);
    const password = String(new FormData(e.currentTarget).get("password"));
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Senha alterada.");
    nav({ to: "/conta" });
  }
  return (
    <main className="grid min-h-screen place-items-center px-5">
      <form onSubmit={submit} className="w-full max-w-md space-y-4 border bg-card p-8">
        <h1 className="text-4xl">Nova senha</h1>
        {recovery ? (
          <>
            <label htmlFor="new-password">Nova senha</label>
            <Input id="new-password" name="password" type="password" minLength={8} required />
            <Button disabled={busy} className="w-full">
              {busy ? "Salvando..." : "Salvar senha"}
            </Button>
          </>
        ) : (
          <p className="text-muted-foreground">
            Abra o link de recuperação enviado ao seu e-mail para definir uma nova senha.
          </p>
        )}
      </form>
    </main>
  );
}
