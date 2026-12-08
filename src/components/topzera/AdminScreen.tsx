import { Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import {
  Users,
  ShoppingBag,
  Plug,
  Settings,
  ArrowUpRight,
  Search,
  Plus,
  Ban,
  Trash2,
  ShieldOff,
  ShieldCheck,
  Gift,
  FileDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAdmin, adminAction } from "@/lib/store.functions";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice, accessIsActive } from "@/lib/store-rules";
export const adminOptions = { queryKey: ["admin"], queryFn: () => getAdmin() };
const nav = [
  { to: "/admin/whitelist", name: "Whitelist", icon: Users },
  { to: "/admin/vendas", name: "Vendas", icon: ShoppingBag },
  { to: "/admin/testes", name: "Testes", icon: Gift },
  { to: "/admin/arquivos", name: "Arquivos", icon: FileDown },
  { to: "/admin/integracoes", name: "Integrações", icon: Plug },
  { to: "/admin/configuracoes", name: "Configurações", icon: Settings },
] as const;
export function AdminScreen({
  view,
}: {
  view: "whitelist" | "vendas" | "testes" | "arquivos" | "integracoes" | "configuracoes";
}) {
  const { data } = useSuspenseQuery(adminOptions);
  const action = useServerFn(adminAction);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);
  async function run(input: Parameters<typeof action>[0]["data"]) {
    setBusy(true);
    try {
      await action({ data: input });
      await qc.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Alteração salva");
      setAdding(false);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar");
    } finally {
      setBusy(false);
    }
  }
  async function upload(key: string, file: File) {
    const path = `${key}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`;
    setBusy(true);
    const up = await supabase.storage.from("downloads").upload(path, file);
    setBusy(false);
    if (up.error) {
      toast.error(up.error.message);
      return;
    }
    await run({ action: "set_download", key, path, fileName: file.name });
  }
  const wl = data.whitelist.filter((w) => w.nick.toLowerCase().includes(search.toLowerCase()));
  const orders = data.orders.filter((o) =>
    `${o.nick} ${o.plan_name}`.toLowerCase().includes(search.toLowerCase()),
  );
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      <aside className="border-b bg-card p-6 lg:border-r">
        <Link to="/" className="font-display text-3xl">
          TOP<span className="text-primary">ZERA</span>
        </Link>
        <p className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
          ADMINISTRAÇÃO
        </p>
        <nav className="mt-9 flex flex-wrap gap-2 lg:flex-col">
          {nav.map((n) => (
            <Button
              asChild
              key={n.to}
              variant={view === n.to.split("/").at(-1) ? "default" : "ghost"}
              className="justify-start"
            >
              <Link to={n.to}>
                <n.icon />
                {n.name}
              </Link>
            </Button>
          ))}
        </nav>
        <Button asChild variant="outline" className="mt-8">
          <Link to="/conta">
            Minha conta <ArrowUpRight />
          </Link>
        </Button>
      </aside>
      <main className="min-w-0 px-5 py-8 lg:px-10">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">TOPZERA / PAINEL</p>
        <h1 className="mt-3 text-5xl">{nav.find((n) => n.to.endsWith(view))?.name}</h1>
        <div className="mt-8 grid grid-cols-2 gap-4 border-y py-6 md:grid-cols-4">
          <div>
            <p className="text-xs text-muted-foreground">Acessos ativos</p>
            <strong className="mt-2 block text-3xl">
              {
                data.whitelist.filter((w) => accessIsActive(w.ativo, w.expires_at, Date.now()))
                  .length
              }
            </strong>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Pedidos pagos</p>
            <strong className="mt-2 block text-3xl">
              {data.orders.filter((o) => o.status === "paid").length}
            </strong>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Faturamento total</p>
            <strong className="mt-2 block text-3xl">
              R${" "}
              {formatPrice(
                data.orders
                  .filter((o) => o.status === "paid")
                  .reduce((s, o) => s + o.price_cents, 0),
              )}
            </strong>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Administradores</p>
            <strong className="mt-2 block text-3xl">{data.roles.length}</strong>
          </div>
        </div>
        {(view === "whitelist" || view === "vendas") && (
          <div className="mt-8 flex flex-wrap justify-between gap-3">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Pesquisar nick..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {view === "vendas" && (
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (window.confirm("Remover todos os pedidos não pagos com mais de 30 minutos?"))
                    run({ action: "purge_pending" });
                }}
              >
                <Trash2 /> Limpar não pagos (+30 min)
              </Button>
            )}
            {view === "whitelist" && (
              <Button onClick={() => setAdding(!adding)}>
                <Plus /> Adicionar nick
              </Button>
            )}
          </div>
        )}
        {adding && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              run({
                action: "add",
                nick: String(f.get("nick")),
                days: f.get("days") ? Number(f.get("days")) : null,
              });
            }}
            className="mt-5 flex flex-wrap items-end gap-3 border-y py-5"
          >
            <label className="text-xs">
              Nick
              <Input name="nick" required placeholder="Nome_Sobrenome" />
            </label>
            <label className="text-xs">
              Dias (vazio = permanente)
              <Input name="days" type="number" min={1} max={3650} />
            </label>
            <Button disabled={busy}>Liberar acesso</Button>
          </form>
        )}
        {view === "whitelist" && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  {["Nick", "Produto", "Status", "Expiração", ""].map((t) => (
                    <th key={t} className="p-3">
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {wl.map((w) => (
                  <tr className="border-b" key={w.id}>
                    <td className="p-3 font-semibold">{w.nick}</td>
                    <td className="p-3">{w.produto}</td>
                    <td className="p-3">
                      <span
                        className={
                          accessIsActive(w.ativo, w.expires_at, Date.now())
                            ? "text-success"
                            : "text-destructive"
                        }
                      >
                        {accessIsActive(w.ativo, w.expires_at, Date.now()) ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td className="p-3">
                      {w.expires_at ? new Date(w.expires_at).toLocaleString("pt-BR") : "Permanente"}
                    </td>
                    <td>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={w.ativo ? "Bloquear acesso" : "Desbloquear acesso"}
                        aria-label={`${w.ativo ? "Bloquear" : "Desbloquear"} ${w.nick}`}
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `${w.ativo ? "Bloquear" : "Desbloquear"} o acesso de ${w.nick}?`,
                            )
                          )
                            run({ action: w.ativo ? "block" : "unblock", id: w.id });
                        }}
                      >
                        {w.ativo ? <Ban /> : <ShieldOff />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive"
                        title="Excluir whitelist"
                        aria-label={`Excluir ${w.nick}`}
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Excluir permanentemente ${w.nick} e suas ativações? O histórico de pagamentos será preservado.`,
                            )
                          )
                            run({ action: "delete", id: w.id });
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!wl.length && (
              <p className="py-12 text-center text-muted-foreground">Nenhum nick encontrado.</p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">Histórico completo de liberações.</p>
          </div>
        )}
        {view === "vendas" && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  {["Data", "Nick", "Plano", "Valor", "Status", "Pagamento", ""].map((t) => (
                    <th className="p-3" key={t}>
                      {t}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr className="border-b" key={o.id}>
                    <td className="p-3">{new Date(o.created_at).toLocaleString("pt-BR")}</td>
                    <td className="p-3">{o.nick}</td>
                    <td className="p-3">{o.plan_name}</td>
                    <td className="p-3">R$ {formatPrice(o.price_cents)}</td>
                    <td className="p-3">
                      {
                        {
                          pending: "Pendente",
                          paid: "Pago",
                          refunded: "Reembolsado",
                          charged_back: "Contestado",
                        }[o.status]
                      }
                    </td>
                    <td className="p-3">{o.payment_id ?? "—"}</td>
                    <td>
                      {o.status === "pending" && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive"
                          aria-label={`Remover pedido de ${o.nick}`}
                          disabled={busy}
                          onClick={() => {
                            if (window.confirm(`Remover o pedido não pago de ${o.nick}?`))
                              run({ action: "delete_order", id: o.id });
                          }}
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length && (
              <p className="py-12 text-center text-muted-foreground">Nenhum pedido encontrado.</p>
            )}
          </div>
        )}
        {view === "testes" && (
          <div className="mt-8 divide-y">
            {data.trials.map((t) => {
              const p = data.profiles.find((x) => x.id === t.user_id);
              return (
                <div key={t.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {t.nick} · BRP {t.server}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {p?.display_name || p?.email || t.user_id} ·{" "}
                      {new Date(t.created_at).toLocaleString("pt-BR")} ·{" "}
                      {{ pending: "Aguardando", approved: "Liberado", rejected: "Recusado" }[t.status] ?? t.status}
                    </p>
                  </div>
                  {t.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        disabled={busy}
                        onClick={() => {
                          const d = window.prompt("Quantos dias de teste liberar?", "3");
                          const days = Number(d);
                          if (d && Number.isInteger(days) && days > 0)
                            run({ action: "approve_trial", id: t.id, days });
                        }}
                      >
                        Liberar
                      </Button>
                      <Button
                        variant="outline"
                        disabled={busy}
                        onClick={() => {
                          if (window.confirm(`Recusar o teste de ${t.nick}?`))
                            run({ action: "reject_trial", id: t.id });
                        }}
                      >
                        Recusar
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
            {!data.trials.length && (
              <p className="py-12 text-center text-muted-foreground">Nenhuma solicitação de teste.</p>
            )}
          </div>
        )}
        {view === "arquivos" && (
          <div className="mt-8 divide-y">
            {[...data.plans.map((p) => ({ key: p.id, name: p.name })), { key: "trial", name: "Teste grátis" }].map(
              (item) => {
                const cur = data.downloads.find((d) => d.key === item.key);
                return (
                  <div key={item.key} className="flex flex-wrap items-center justify-between gap-3 py-5">
                    <div className="min-w-0">
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {cur ? `Atual: ${cur.file_name}` : "Nenhum arquivo enviado"}
                      </p>
                    </div>
                    <label className="text-sm">
                      <span className="sr-only">Enviar arquivo para {item.name}</span>
                      <Input
                        type="file"
                        disabled={busy}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void upload(item.key, f);
                          e.target.value = "";
                        }}
                      />
                    </label>
                  </div>
                );
              },
            )}
          </div>
        )}
        {view === "integracoes" && (
          <div className="mt-8 divide-y">
            <section className="py-6">
              <h2 className="text-3xl">MERCADO PAGO</h2>
              <p className="mt-3 flex items-center gap-2 text-success">
                <ShieldCheck className="size-4" />
                {data.connected ? "Conectado" : "Não configurado"}
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Conta de teste. Use um comprador de teste do Brasil para validar o pagamento.
              </p>
            </section>
            <section className="py-6">
              <h2 className="text-3xl">SA-MP</h2>
              <p className="mt-3 break-all font-mono text-sm text-muted-foreground">
                /api/public/check?nick=Nome_Sobrenome
              </p>
            </section>
            <section className="py-6">
              <h2 className="text-3xl">DISCORD</h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Bot não conectado. Nenhuma credencial armazenada.
              </p>
            </section>
          </div>
        )}
        {view === "configuracoes" && (
          <section className="mt-8">
            <h2 className="text-3xl">ADMINISTRADORES</h2>
            <div className="mt-5 space-y-3">
              {data.profiles.map((p) => {
                const admin = data.roles.some((r) => r.user_id === p.id);
                return (
                  <div key={p.id} className="flex items-center justify-between gap-3 border-b py-4">
                    <span>{p.display_name || p.id}</span>
                    <Button
                      disabled={busy}
                      variant={admin ? "outline" : "secondary"}
                      onClick={() => {
                        if (
                          window.confirm(
                            admin ? "Remover administrador?" : "Conceder acesso de administrador?",
                          )
                        )
                          run({ action: "role", userId: p.id, grant: !admin });
                      }}
                    >
                      {admin ? "Remover acesso" : "Tornar admin"}
                    </Button>
                  </div>
                );
              })}
            </div>
            <h2 className="mt-10 text-3xl">CREDENCIAIS SEGURAS</h2>
            <p className="mt-3 max-w-xl text-sm text-muted-foreground">
              As credenciais de pagamento permanecem protegidas e não são exibidas no painel.
              Alterações são feitas nas conexões do projeto.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
