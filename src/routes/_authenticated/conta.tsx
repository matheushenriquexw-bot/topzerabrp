import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { LogOut, ShieldCheck, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { getAccount, syncOrder } from "@/lib/store.functions";
import { pageHead } from "@/lib/seo";
import { accessIsActive, formatPrice } from "@/lib/store-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const options = { queryKey: ["account"], queryFn: () => getAccount() };
export const Route = createFileRoute("/_authenticated/conta")({
  head: () => pageHead("Minha conta", "Gerencie seu perfil, acessos e pedidos Topzera."),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: Account,
});
function Account() {
  const { data } = useSuspenseQuery(options);
  const qc = useQueryClient();
  const sync = useServerFn(syncOrder);
  const [busy, setBusy] = useState(false);
  async function refresh() {
    setBusy(true);
    try {
      for (const o of data.orders.filter((o) => o.status === "pending"))
        await sync({ data: { orderId: o.id } });
      await qc.invalidateQueries({ queryKey: ["account"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao verificar");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (data.orders.some((o) => o.status === "pending")) void refresh();
  }, []);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!data.profile) return;
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: String(f.get("name")), avatar_url: String(f.get("avatar")) || null })
      .eq("id", data.profile.id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Perfil salvo");
    qc.invalidateQueries({ queryKey: ["account"] });
  }
  return (
    <div className="mx-auto min-h-screen max-w-7xl px-5 py-7">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <Link to="/" className="font-display text-3xl">
          TOP<span className="text-primary">ZERA</span>
        </Link>
        <div className="flex gap-3">
          {data.admin && (
            <Button asChild variant="outline">
              <Link to="/admin/whitelist">
                <ShieldCheck /> Administração
              </Link>
            </Button>
          )}
          <Button variant="ghost" onClick={() => supabase.auth.signOut()}>
            <LogOut /> Sair
          </Button>
        </div>
      </header>
      <h1 className="mt-12 text-5xl">OLÁ, {data.profile?.display_name || "JOGADOR"}.</h1>
      <p className="mt-2 text-muted-foreground">Seu próximo nível está aqui.</p>
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl">MEUS ACESSOS</h2>
          <Button asChild>
            <Link to="/">Ver planos</Link>
          </Button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {data.access.length ? (
            data.access.map((a) => (
              <article className="rounded border bg-card p-6" key={a.id}>
                <span
                  className={`text-xs font-bold uppercase ${accessIsActive(a.ativo, a.expires_at, Date.now()) ? "text-success" : "text-destructive"}`}
                >
                  {accessIsActive(a.ativo, a.expires_at, Date.now()) ? "Ativo" : "Inativo"}
                </span>
                <h3 className="mt-3 text-3xl">{a.nick}</h3>
                <p className="mt-2 text-muted-foreground">{a.produto}</p>
                <p className="mt-4 text-sm">
                  {a.expires_at
                    ? "Válido até " + new Date(a.expires_at).toLocaleDateString("pt-BR")
                    : "Acesso permanente"}
                </p>
              </article>
            ))
          ) : (
            <p className="py-8 text-muted-foreground">Nenhum acesso liberado ainda.</p>
          )}
        </div>
      </section>
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl">MEUS PEDIDOS</h2>
          <Button disabled={busy} onClick={refresh} variant="outline">
            <RefreshCw className={busy ? "animate-spin" : ""} /> Verificar pagamentos
          </Button>
        </div>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="p-3">Nick</th>
                <th>Plano</th>
                <th>Valor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.orders.map((o) => (
                <tr key={o.id} className="border-b">
                  <td className="p-3">{o.nick}</td>
                  <td>{o.plan_name}</td>
                  <td>R$ {formatPrice(o.price_cents)}</td>
                  <td>
                    {
                      {
                        pending: "Aguardando pagamento",
                        paid: "Pago",
                        refunded: "Reembolsado",
                        charged_back: "Contestado",
                      }[o.status]
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!data.orders.length && (
            <p className="py-8 text-muted-foreground">Você ainda não tem pedidos.</p>
          )}
        </div>
      </section>
      <section className="my-12 max-w-lg">
        <h2 className="text-3xl">MEU PERFIL</h2>
        <form onSubmit={save} className="mt-5 space-y-4">
          <label className="block text-sm">
            Nome de exibição
            <Input
              name="name"
              required
              minLength={2}
              maxLength={40}
              defaultValue={data.profile?.display_name}
            />
          </label>
          <label className="block text-sm">
            URL do avatar
            <Input name="avatar" type="url" defaultValue={data.profile?.avatar_url ?? ""} />
          </label>
          <Button>Salvar perfil</Button>
        </form>
      </section>
    </div>
  );
}
