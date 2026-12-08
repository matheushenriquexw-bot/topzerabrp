import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ShieldCheck,
  Gift,
  Minus,
  Plus,
  Gamepad2,
  RefreshCw,
  Headphones,
  LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Header } from "@/components/topzera/Header";
import { DiscordButton } from "@/components/topzera/DiscordButton";
import { useSession } from "@/hooks/use-session";
import { getPlans, checkout, claimTrial } from "@/lib/store.functions";
import { formatPrice, nickPattern, purchaseTotal } from "@/lib/store-rules";
import { BRP_SERVERS, type BrpServer } from "@/lib/discord-rules";
import { pageHead } from "@/lib/seo";
import cover from "@/assets/topzera-cover.asset.json";
const plansQuery = { queryKey: ["plans"], queryFn: () => getPlans() };
export const Route = createFileRoute("/")({
  head: () => {
    const h = pageHead(
      "Topzera — Mod para Brasil Roleplay",
      "Topzera para SA-MP: Principal por R$ 14,99 ou Completo por R$ 24,99. Nicks adicionais por R$ 2,50 e acesso com Discord.",
    );
    return h;
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(plansQuery),
  component: Store,
});
function ServerSelect({
  value,
  onChange,
  label,
}: {
  value: BrpServer;
  onChange: (value: BrpServer) => void;
  label: string;
}) {
  return (
    <Select
      value={value}
      onValueChange={(v) => {
        const s = BRP_SERVERS.find((s) => s === v);
        if (s) onChange(s);
      }}
    >
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {BRP_SERVERS.map((s) => (
          <SelectItem key={s} value={s}>
            Brasil Roleplay {s}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
function Store() {
  const { data: plans } = useSuspenseQuery(plansQuery);
  const { session } = useSession();
  const buy = useServerFn(checkout);
  const trial = useServerFn(claimTrial);
  const [selected, setSelected] = useState<(typeof plans)[number] | null>(null);
  const [nick, setNick] = useState("");
  const [count, setCount] = useState(1);
  const [server, setServer] = useState<BrpServer>("1");
  const [trialServer, setTrialServer] = useState<BrpServer>("1");
  const [trialNick, setTrialNick] = useState("");
  const [busy, setBusy] = useState(false);
  const total = selected
    ? purchaseTotal(selected.price_cents, selected.extra_nick_cents, count, selected.max_servers)
    : 0;
  async function startTrial() {
    if (!session || !nickPattern.test(trialNick)) {
      toast.error("Informe um nick válido, de 3 a 24 caracteres.");
      return;
    }
    setBusy(true);
    try {
      await trial({ data: { nick: trialNick, server: trialServer } });
      toast.success("Solicitação enviada! Aguarde a análise do administrador.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível liberar.");
    } finally {
      setBusy(false);
    }
  }
  async function purchase() {
    if (!selected || !nickPattern.test(nick)) {
      toast.error("Informe um nick válido, sem espaços.");
      return;
    }
    setBusy(true);
    try {
      const r = await buy({ data: { nick, planId: selected.id, server, nickCount: count } });
      window.location.assign(r.url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível abrir o pagamento.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main>
        <section className="relative overflow-hidden border-b">
          <img
            src={cover.url}
            alt="Personagem e lowrider em Los Santos, inspirado em San Andreas"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div className="hero-shade absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase text-muted-foreground">
              <span className="size-1.5 rounded-full bg-success" /> Brasil Roleplay · SA-MP
            </p>
            <h1 className="mt-5 font-display text-7xl leading-none sm:text-8xl">
              TOPZERA<span className="text-primary">.</span>
            </h1>
            <p className="mt-4 max-w-sm text-2xl font-semibold">
              Menos repetição.
              <br />
              Mais jogo.
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Seu mod para Brasil Roleplay. Escolha seu plano e leve o Topzera para o seu nick.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <a href="#planos">
                  Ver planos <ArrowUpRight />
                </a>
              </Button>
              {session && (
                <Button asChild variant="outline" size="lg" className="bg-background/40">
                  <a href="#teste">
                    Teste grátis <ArrowRight />
                  </a>
                </Button>
              )}
            </div>
            <p className="mt-7 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-success" /> Acesso permanente · Pagamento único
            </p>
          </div>
        </section>
        <section id="planos" className="scroll-mt-6 border-b">
          <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8 md:py-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase text-primary">Escolha seu acesso</p>
                <h2 className="mt-2 font-body text-3xl font-semibold">
                  Seu próximo nível começa aqui.
                </h2>
              </div>
              <span className="text-sm text-muted-foreground">BRP 1, 3, 4 e 5</span>
            </div>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {plans.map((p) => (
                <article
                  key={p.id}
                  className={`relative flex flex-col rounded-lg border bg-card/40 p-6 sm:p-8 ${p.max_servers === 2 ? "border-primary/60" : ""}`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-body text-xl font-semibold">{p.name}</h3>
                    {p.max_servers === 2 ? (
                      <RefreshCw className="size-5 text-primary" />
                    ) : (
                      <Gamepad2 className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
                  <div className="my-6 flex items-baseline gap-2">
                    <span className="text-sm text-muted-foreground">R$</span>
                    <strong className="text-4xl font-semibold">{formatPrice(p.price_cents)}</strong>
                    <span className="text-xs text-muted-foreground">uma vez</span>
                  </div>
                  <ul className="flex-1 space-y-3 border-t pt-5">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className="mt-7 h-11 w-full"
                    variant={p.max_servers === 2 ? "default" : "secondary"}
                    onClick={() => {
                      setCount(p.max_servers);
                      setSelected(p);
                    }}
                  >
                    Escolher {p.name} <ArrowUpRight />
                  </Button>
                </article>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Plus className="size-4" /> Nick adicional por R$ 2,50 · até 4 servidores
              </span>
              <span className="flex items-center gap-2">
                <LockKeyhole className="size-3.5" /> Mercado Pago
              </span>
            </div>
          </div>
        </section>
        {session && (
          <section id="teste" className="border-b">
            <div className="mx-auto grid max-w-5xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-2">
              <div>
                <p className="flex items-center gap-2 text-sm font-semibold text-accent">
                  <Gift className="size-4" /> Teste grátis sob análise
                </p>
                <h2 className="mt-2 font-body text-2xl font-semibold">Experimente o Topzera.</h2>
                <p className="mt-3 text-sm text-muted-foreground">
                  Solicite o teste; após aprovação o download fica no seu perfil. Um por conta, conexão e nick novo.
                </p>
              </div>
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void startTrial();
                }}
              >
                <ServerSelect
                  value={trialServer}
                  onChange={setTrialServer}
                  label="Servidor do teste"
                />
                <Input
                  aria-label="Nick para teste"
                  placeholder="Nome_Sobrenome"
                  value={trialNick}
                  onChange={(e) => setTrialNick(e.target.value)}
                  required
                />
                <Button type="submit" disabled={busy} className="w-full">
                  Solicitar teste <ArrowRight />
                </Button>
              </form>
            </div>
          </section>
        )}
        <section>
          <div className="mx-auto grid max-w-5xl gap-6 px-5 py-9 sm:px-8 sm:grid-cols-3">
            <div className="flex gap-3">
              <Gamepad2 className="size-5 shrink-0 text-primary" />
              <div>
                <h2 className="font-body text-sm font-semibold">Feito para Brasil Roleplay</h2>
                <p className="mt-1 text-xs text-muted-foreground">SA-MP e MoonLoader no PC.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <ShieldCheck className="size-5 shrink-0 text-success" />
              <div>
                <h2 className="font-body text-sm font-semibold">Seu nick, seu acesso</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ativação por servidor na sua conta.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Headphones className="size-5 shrink-0 text-accent" />
              <div>
                <h2 className="font-body text-sm font-semibold">Conta conectada ao Discord</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Seu perfil e seus pedidos juntos.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
          <Link to="/" className="font-display text-xl">
            TOP<span className="text-primary">ZERA</span>
          </Link>
          <p className="text-xs text-muted-foreground">
            © 2026 Topzera · Não afiliado à Rockstar Games.
          </p>
        </div>
      </footer>
      <Dialog
        open={!!selected}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-body text-xl font-semibold">
              Topzera · {selected?.name}
            </DialogTitle>
            <DialogDescription>
              Acesso permanente · Liberação após confirmação do pagamento.
            </DialogDescription>
          </DialogHeader>
          {session && selected ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void purchase();
              }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between gap-3 border-y py-4">
                <div>
                  <p className="text-sm font-semibold">Quantidade de nicks</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {selected.max_servers} incluído(s) · extra R${" "}
                    {formatPrice(selected.extra_nick_cents)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Remover nick"
                    disabled={count <= selected.max_servers}
                    onClick={() => setCount(count - 1)}
                  >
                    <Minus />
                  </Button>
                  <span className="w-4 text-center font-semibold">{count}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    aria-label="Adicionar nick"
                    disabled={count >= 4}
                    onClick={() => setCount(count + 1)}
                  >
                    <Plus />
                  </Button>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">Primeiro servidor</label>
                <ServerSelect value={server} onChange={setServer} label="Servidor da compra" />
              </div>
              <label className="block text-sm font-medium" htmlFor="purchase-nick">
                Primeiro nick
                <Input
                  id="purchase-nick"
                  className="mt-2"
                  placeholder="Nome_Sobrenome"
                  value={nick}
                  onChange={(e) => setNick(e.target.value)}
                  required
                  minLength={3}
                  maxLength={24}
                />
              </label>
              <div className="flex justify-between border-t pt-4">
                <span>Total</span>
                <strong>R$ {formatPrice(total)}</strong>
              </div>
              <Button type="submit" disabled={busy} className="w-full">
                {busy ? "Abrindo pagamento..." : "Pagar com Mercado Pago"}
                <ArrowUpRight />
              </Button>
            </form>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">Conecte seu Discord para comprar.</p>
              <DiscordButton className="w-full" />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
