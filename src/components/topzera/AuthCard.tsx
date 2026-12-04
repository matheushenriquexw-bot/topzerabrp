import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export function AuthCard({ mode }: { mode: "login" | "cadastro" }) {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    setBusy(true);
    try {
      if (mode === "cadastro") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/conta",
            data: { display_name: String(f.get("name")) },
          },
        });
        if (error) throw error;
        setSent(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        nav({ to: "/conta" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Não foi possível continuar");
    } finally {
      setBusy(false);
    }
  }
  async function forgot() {
    const email = (document.getElementById("email") as HTMLInputElement | null)?.value;
    if (!email) {
      toast.error("Informe seu e-mail primeiro.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    error ? toast.error(error.message) : toast.success("Enviamos o link para redefinir sua senha.");
  }
  return (
    <main className="grid min-h-screen place-items-center stripe px-5">
      <div className="w-full max-w-md border bg-card p-8 glow">
        <Link to="/" className="font-display text-4xl">
          TOP<span className="text-primary">ZERA</span>
        </Link>
        {sent ? (
          <div className="mt-8">
            <h1 className="text-4xl">Confirme seu e-mail</h1>
            <p className="mt-3 text-muted-foreground">
              Abra o link que enviamos para ativar sua conta.
            </p>
          </div>
        ) : (
          <>
            <h1 className="mt-8 text-4xl">
              {mode === "login" ? "Entrar na conta" : "Criar sua conta"}
            </h1>
            <form onSubmit={submit} className="mt-6 space-y-4">
              {mode === "cadastro" && (
                <div>
                  <Label htmlFor="name">Nome de exibição</Label>
                  <Input id="name" name="name" required minLength={2} maxLength={40} />
                </div>
              )}
              <div>
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" required />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input id="password" name="password" type="password" required minLength={8} />
              </div>
              <Button disabled={busy} className="w-full" size="lg">
                {busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Criar conta"}
              </Button>
            </form>
            {mode === "login" && (
              <Button variant="link" className="mt-2 px-0" onClick={forgot}>
                Esqueci minha senha
              </Button>
            )}
            <p className="mt-5 text-sm text-muted-foreground">
              {mode === "login" ? (
                <>
                  Novo por aqui?{" "}
                  <Link className="text-primary" to="/cadastro">
                    Crie sua conta
                  </Link>
                </>
              ) : (
                <>
                  Já tem conta?{" "}
                  <Link className="text-primary" to="/login">
                    Entrar
                  </Link>
                </>
              )}
            </p>
          </>
        )}
      </div>
    </main>
  );
}
