import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  Copy,
  Gamepad2,
  ImagePlus,
  Loader2,
  LogOut,
  Mail,
  ReceiptText,
  RefreshCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { getAccount, syncOrder } from "@/lib/store.functions";
import { pageHead } from "@/lib/seo";
import { accessIsActive, formatPrice } from "@/lib/store-rules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
const options = { queryKey: ["account"], queryFn: () => getAccount() };
export const Route = createFileRoute("/_authenticated/conta")({
  head: () =>
    pageHead(
      "Perfil do jogador",
      "Seu perfil Topzera: foto, informações da conta, acessos e histórico de pedidos.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(options),
  component: Account,
});
const date = (value: string) =>
  new Date(value).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" });
const statusLabels = {
  pending: "Aguardando pagamento",
  paid: "Pago",
  refunded: "Reembolsado",
  charged_back: "Contestado",
};
function Account() {
  const { data } = useSuspenseQuery(options);
  const { session } = useSession();
  const qc = useQueryClient();
  const sync = useServerFn(syncOrder);
  const [busy, setBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(data.profile?.display_name ?? "");
  const [avatar, setAvatar] = useState(data.profile?.avatar_url ?? "");
  const savedName = data.profile?.display_name || "Jogador";
  const initials = (value: string) =>
    value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "J";
  const active = data.access.filter((a) => accessIsActive(a.ativo, a.expires_at, Date.now()));
  const pending = data.orders.filter((o) => o.status === "pending").length;
  const dirty =
    name !== (data.profile?.display_name ?? "") || avatar !== (data.profile?.avatar_url ?? "");
  useEffect(() => {
    setName(data.profile?.display_name ?? "");
    setAvatar(data.profile?.avatar_url ?? "");
  }, [data.profile?.display_name, data.profile?.avatar_url]);
  async function refresh() {
    setBusy(true);
    try {
      for (const o of data.orders.filter((o) => o.status === "pending"))
        await sync({ data: { orderId: o.id } });
      await qc.invalidateQueries({ queryKey: ["account"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Falha ao verificar pagamentos");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (data.orders.some((o) => o.status === "pending")) void refresh();
  }, []);
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!data.profile || saving) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({ display_name: name.trim(), avatar_url: avatar.trim() || null })
        .eq("id", data.profile.id);
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["account"] });
      toast.success("Perfil atualizado com sucesso");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível salvar o perfil");
    } finally {
      setSaving(false);
    }
  }
  async function copyId() {
    if (!data.profile) return;
    try {
      await navigator.clipboard.writeText(data.profile.id);
      toast.success("ID da conta copiado");
    } catch {
      toast.error("Não foi possível copiar o ID");
    }
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) toast.error("Não foi possível sair. Tente novamente.");
  }
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/40">
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="w-fit font-display text-3xl">
            TOP<span className="text-primary">ZERA</span>
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm font-semibold sm:block">
              {savedName}
            </span>
            <Avatar className="size-9 border">
              <AvatarImage
                src={data.profile?.avatar_url ?? undefined}
                alt={savedName}
                className="object-cover"
              />
              <AvatarFallback className="text-xs font-bold">{initials(savedName)}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      </header>
      <Tabs
        defaultValue="perfil"
        className="mx-auto grid max-w-7xl gap-0 lg:min-h-[calc(100vh-77px)] lg:grid-cols-[220px_minmax(0,1fr)]"
      >
        <aside className="min-w-0 border-b px-5 py-5 lg:border-r lg:border-b-0 lg:px-6 lg:py-8">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="mb-6 justify-start px-0 text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            <Link to="/">
              <ArrowLeft /> Voltar à loja
            </Link>
          </Button>
          <p className="mb-3 text-xs font-semibold uppercase text-muted-foreground">
            Área do jogador
          </p>
          <TabsList className="grid h-auto w-full grid-cols-3 gap-1 bg-transparent p-0 lg:grid-cols-1">
            <TabsTrigger
              value="perfil"
              className="justify-center gap-2 py-3 data-[state=active]:bg-muted data-[state=active]:shadow-none lg:justify-start"
            >
              <UserRound className="size-4 shrink-0" /> Perfil
            </TabsTrigger>
            <TabsTrigger
              value="acessos"
              className="justify-center gap-2 py-3 data-[state=active]:bg-muted data-[state=active]:shadow-none lg:justify-start"
            >
              <Gamepad2 className="size-4 shrink-0" /> Acessos
            </TabsTrigger>
            <TabsTrigger
              value="pedidos"
              className="justify-center gap-2 py-3 data-[state=active]:bg-muted data-[state=active]:shadow-none lg:justify-start"
            >
              <ReceiptText className="size-4 shrink-0" /> Pedidos
            </TabsTrigger>
          </TabsList>
          <div className="mt-6 hidden border-t pt-5 lg:block">
            {data.admin && (
              <Button asChild variant="ghost" className="mb-2 w-full justify-start">
                <Link to="/admin/whitelist">
                  <ShieldCheck /> Administração
                </Link>
              </Button>
            )}
            <Button
              variant="ghost"
              onClick={signOut}
              className="w-full justify-start text-destructive"
            >
              <LogOut /> Sair da conta
            </Button>
          </div>
        </aside>
        <main className="min-w-0 px-5 py-7 sm:px-8 lg:px-10 lg:py-9">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Minha conta</p>
              <h1 className="mt-1 font-body text-2xl font-semibold">Perfil do jogador</h1>
            </div>
            <Button asChild variant="outline" className="hidden sm:inline-flex">
              <Link to="/">
                Ver planos <ArrowUpRight />
              </Link>
            </Button>
          </div>
          <section
            className="mt-7 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 border-y py-6 sm:gap-5"
            aria-label="Resumo do jogador"
          >
            <Avatar className="size-16 border-2 border-border sm:size-20">
              <AvatarImage
                src={data.profile?.avatar_url ?? undefined}
                alt={`Foto de ${savedName}`}
                className="object-cover"
              />
              <AvatarFallback className="bg-secondary text-xl font-semibold">
                {initials(savedName)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <h2 className="break-words font-body text-xl font-semibold sm:text-2xl">
                {savedName}
              </h2>
              <p className="mt-1 break-all text-sm text-muted-foreground">
                {session?.user.email ?? "Conta Topzera"}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded border bg-muted px-2 py-1">
                  <UserRound className="size-3" /> Jogador Topzera
                </span>
                {data.admin && (
                  <span className="inline-flex items-center gap-1.5 text-primary">
                    <ShieldCheck className="size-3.5" /> Administrador
                  </span>
                )}
                {session?.user.created_at && (
                  <span className="text-muted-foreground">
                    Membro desde {date(session.user.created_at)}
                  </span>
                )}
              </div>
            </div>
          </section>
          <dl className="grid grid-cols-3 divide-x border-b py-5">
            <div className="min-w-0 pr-3">
              <dt className="text-xs text-muted-foreground sm:text-sm">Acessos ativos</dt>
              <dd className="mt-2 text-2xl font-semibold text-success">
                {active.length.toString().padStart(2, "0")}
              </dd>
            </div>
            <div className="min-w-0 px-4 sm:px-6">
              <dt className="text-xs text-muted-foreground sm:text-sm">Pedidos recentes</dt>
              <dd className="mt-2 text-2xl font-semibold">
                {data.orders.length.toString().padStart(2, "0")}
              </dd>
            </div>
            <div className="min-w-0 pl-4 sm:pl-6">
              <dt className="text-xs text-muted-foreground sm:text-sm">Pendentes</dt>
              <dd
                className={`mt-2 text-2xl font-semibold ${pending ? "text-warning" : "text-muted-foreground"}`}
              >
                {pending.toString().padStart(2, "0")}
              </dd>
            </div>
          </dl>
          <TabsContent value="perfil" className="mt-8">
            <div className="grid min-w-0 gap-10 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <section className="min-w-0">
                <h2 className="font-body text-lg font-semibold">Editar perfil</h2>
                <form onSubmit={save} className="mt-6 space-y-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <Avatar className="size-16 border">
                      <AvatarImage
                        src={avatar || undefined}
                        alt="Prévia da foto do perfil"
                        className="object-cover"
                      />
                      <AvatarFallback className="bg-secondary font-semibold">
                        {initials(name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">Foto do jogador</p>
                      <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto px-0 py-1"
                        onClick={() => document.getElementById("player-avatar")?.focus()}
                      >
                        <ImagePlus /> Alterar foto
                      </Button>
                    </div>
                  </div>
                  <label htmlFor="player-name" className="block text-sm font-medium">
                    Nome de exibição
                    <Input
                      id="player-name"
                      name="name"
                      required
                      minLength={2}
                      maxLength={40}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="nickname"
                      className="mt-2 h-11 bg-card/40"
                    />
                  </label>
                  <label htmlFor="player-avatar" className="block text-sm font-medium">
                    Link da foto
                    <Input
                      id="player-avatar"
                      name="avatar"
                      type="url"
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      placeholder="https://"
                      className="mt-2 h-11 bg-card/40"
                    />
                  </label>
                  <div className="flex flex-wrap items-center gap-3 border-t pt-5">
                    <Button type="submit" disabled={!dirty || saving || !data.profile}>
                      {saving ? <Loader2 className="animate-spin" /> : <Save />}
                      {saving ? "Salvando..." : "Salvar alterações"}
                    </Button>
                    {dirty && (
                      <Button
                        type="button"
                        variant="ghost"
                        disabled={saving}
                        onClick={() => {
                          setName(data.profile?.display_name ?? "");
                          setAvatar(data.profile?.avatar_url ?? "");
                        }}
                      >
                        Cancelar
                      </Button>
                    )}
                  </div>
                </form>
              </section>
              <section className="min-w-0 border-t pt-6 xl:border-t-0 xl:border-l xl:pt-0 xl:pl-8">
                <h2 className="font-body text-lg font-semibold">Detalhes da conta</h2>
                <dl className="mt-6 space-y-6">
                  <div>
                    <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Mail className="size-4" /> E-mail
                    </dt>
                    <dd className="mt-2 break-all text-sm">{session?.user.email ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ShieldCheck className="size-4" /> Verificação
                    </dt>
                    <dd
                      className={`mt-2 flex items-center gap-2 text-sm ${session?.user.email_confirmed_at ? "text-success" : "text-muted-foreground"}`}
                    >
                      {session?.user.email_confirmed_at ? (
                        <>
                          <Check className="size-4" /> E-mail confirmado
                        </>
                      ) : (
                        "E-mail não confirmado"
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-2 text-xs text-muted-foreground">
                      <CalendarDays className="size-4" /> Conta criada em
                    </dt>
                    <dd className="mt-2 text-sm">
                      {session?.user.created_at ? date(session.user.created_at) : "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">ID da conta</dt>
                    <dd className="mt-2 flex min-w-0 items-center gap-2">
                      <span className="min-w-0 break-all font-mono text-xs text-muted-foreground">
                        {data.profile?.id ?? "—"}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="shrink-0"
                        title="Copiar ID da conta"
                        aria-label="Copiar ID da conta"
                        onClick={copyId}
                        disabled={!data.profile}
                      >
                        <Copy />
                      </Button>
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          </TabsContent>
          <TabsContent value="acessos" className="mt-8">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 className="font-body text-lg font-semibold">Meus acessos</h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/">
                  Ver planos <ArrowUpRight />
                </Link>
              </Button>
            </div>
            {data.access.length ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {data.access.map((a) => {
                  const isActive = accessIsActive(a.ativo, a.expires_at, Date.now());
                  return (
                    <article className="min-w-0 rounded-lg border bg-card/40 p-5" key={a.id}>
                      <div className="flex items-center justify-between gap-2">
                        <Gamepad2 className="size-5 text-muted-foreground" />
                        <span
                          className={`inline-flex items-center gap-1.5 text-xs font-medium ${isActive ? "text-success" : "text-destructive"}`}
                        >
                          <span className="size-1.5 rounded-full bg-current" />
                          {isActive ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                      <h3 className="mt-4 break-words font-body text-xl font-semibold">{a.nick}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{a.produto}</p>
                      <dl className="mt-5 space-y-3 border-t pt-4 text-xs">
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-muted-foreground">Liberado em</dt>
                          <dd>{date(a.data_liberacao)}</dd>
                        </div>
                        <div className="flex flex-wrap justify-between gap-2">
                          <dt className="text-muted-foreground">Validade</dt>
                          <dd>{a.expires_at ? date(a.expires_at) : "Permanente"}</dd>
                        </div>
                      </dl>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="py-14 text-center">
                <Gamepad2 className="mx-auto size-9 text-muted-foreground" />
                <h3 className="mt-4 font-body text-lg font-semibold">Nenhum acesso liberado</h3>
                <Button asChild variant="link" className="mt-3">
                  <Link to="/">
                    Escolher um plano <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            )}
          </TabsContent>
          <TabsContent value="pedidos" className="mt-8">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 className="font-body text-lg font-semibold">Meus pedidos</h2>
              <Button disabled={busy} onClick={refresh} variant="outline" size="sm">
                <RefreshCw className={busy ? "animate-spin" : ""} />
                <span className="hidden sm:inline">Verificar pagamentos</span>
                <span className="sm:hidden">Verificar</span>
              </Button>
            </div>
            {data.orders.length ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b text-xs text-muted-foreground">
                    <tr>
                      <th className="py-3 pr-4 font-medium">Nick / Plano</th>
                      <th className="pr-4 font-medium">Data</th>
                      <th className="pr-4 font-medium">Valor</th>
                      <th className="font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.orders.map((o) => (
                      <tr key={o.id} className="border-b">
                        <td className="py-4 pr-4">
                          <p className="font-semibold">{o.nick}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{o.plan_name}</p>
                        </td>
                        <td className="pr-4 text-muted-foreground">{date(o.created_at)}</td>
                        <td className="whitespace-nowrap pr-4">R$ {formatPrice(o.price_cents)}</td>
                        <td>
                          <span
                            className={`inline-flex rounded border px-2 py-1 text-xs ${o.status === "paid" ? "border-success/25 bg-success/10 text-success" : o.status === "pending" ? "border-warning/25 bg-warning/10 text-warning" : "border-destructive/25 bg-destructive/10 text-destructive"}`}
                          >
                            {statusLabels[o.status]}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="py-14 text-center">
                <ReceiptText className="mx-auto size-9 text-muted-foreground" />
                <h3 className="mt-4 font-body text-lg font-semibold">Você ainda não tem pedidos</h3>
                <Button asChild variant="link" className="mt-3">
                  <Link to="/">
                    Explorar planos <ArrowUpRight />
                  </Link>
                </Button>
              </div>
            )}
          </TabsContent>
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-xs text-muted-foreground">
            <span>TOPZERA · Área do jogador</span>
            <div className="flex flex-wrap gap-2 lg:hidden">
              {data.admin && (
                <Button asChild variant="ghost" size="sm">
                  <Link to="/admin/whitelist">
                    <ShieldCheck /> Administração
                  </Link>
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={signOut} className="text-destructive">
                <LogOut /> Sair da conta
              </Button>
            </div>
          </footer>
        </main>
      </Tabs>
    </div>
  );
}
