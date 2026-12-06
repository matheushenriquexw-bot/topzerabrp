import { Link } from "@tanstack/react-router";
import { DiscordButton } from "./DiscordButton";
export function AuthCard({ mode }: { mode: "login" | "cadastro" }) {
  return <main className="grid min-h-screen place-items-center stripe px-5">
    <div className="w-full max-w-md border bg-card p-8 glow">
      <Link to="/" className="font-display text-4xl">TOP<span className="text-primary">ZERA</span></Link>
      <h1 className="mt-8 text-4xl">{mode === "login" ? "Entrar na conta" : "Criar sua conta"}</h1>
      <DiscordButton className="mt-8 h-12 w-full" label={mode === "login" ? "Entrar com Discord" : "Continuar com Discord"} />
      <Link to="/" className="mt-6 block text-sm text-muted-foreground">Voltar à loja</Link>
    </div>
  </main>;
}
