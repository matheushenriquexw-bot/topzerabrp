import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  ShieldCheck,
  Zap,
  Gamepad2,
  Crosshair,
  Package,
  Wrench,
  Gift,
  Clock3,
  Infinity as InfinityIcon,
  ChevronDown,
  LockKeyhole,
  Monitor,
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
import { Header } from "@/components/topzera/Header";
import { useSession } from "@/hooks/use-session";
import { getPlans, checkout, claimTrial } from "@/lib/store.functions";
import { formatPrice, nickPattern } from "@/lib/store-rules";
import { pageHead } from "@/lib/seo";
import cover from "@/assets/topzera-cover.asset.json";
const plansQuery = { queryKey: ["plans"], queryFn: () => getPlans() };
export const Route = createFileRoute("/")({
  head: () => {
    const h = pageHead(
      "Topzera — Seu jogo em outro nível",
      "O mod SA-MP Topzera: automação, recursos completos e planos a partir de R$ 9,90. Experimente grátis por 3 dias.",
    );
    return {
      ...h,
      meta: [
        ...h.meta,
        { property: "og:image", content: cover.url },
        { name: "twitter:image", content: cover.url },
      ],
    };
  },
  loader: ({ context }) => context.queryClient.ensureQueryData(plansQuery),
  component: Store,
});
const features = [
  {
    icon: Crosshair,
    title: "Equipar membros",
    text: "Sua organização pronta para a ação. Equipamento e kits em poucos cliques.",
  },
  {
    icon: Package,
    title: "Cofre & Caixa Farm",
    text: "Organize seus recursos com rotinas automáticas de armazenamento.",
  },
  {
    icon: Zap,
    title: "Auto Fabricar",
    text: "Mais eficiência na produção. Configure armas, quantidades e destino.",
  },
  {
    icon: Wrench,
    title: "Controle completo",
    text: "Atalhos, notificações e configurações do seu jeito, em um único menu.",
  },
];
function Store() {
  const { data: plans } = useSuspenseQuery(plansQuery);
  const { session } = useSession();
  const buy = useServerFn(checkout);
  const trial = useServerFn(claimTrial);
  const [selected, setSelected] = useState<(typeof plans)[number] | null>(null);
  const [nick, setNick] = useState("");
  const [trialNick, setTrialNick] = useState("");
  const [busy, setBusy] = useState(false);
  async function startTrial() {
    if (!nickPattern.test(trialNick)) {
      toast.error("Informe um nick válido, de 3 a 24 caracteres.");
      return;
    }
    if (!session) {
      toast.info("Entre ou crie sua conta para resgatar o teste.");
      return;
    }
    setBusy(true);
    try {
      await trial({ data: { nick: trialNick } });
      toast.success("Teste liberado! Você tem 3 dias de acesso.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível liberar");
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
      const r = await buy({ data: { nick, planId: selected.id, origin: window.location.origin } });
      window.location.assign(r.url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível abrir o pagamento");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Header />
      <main>
        <section className="relative min-h-[600px] overflow-hidden border-b">
          <img
            src={cover.url}
            alt="Rua de Los Santos com personagem e lowrider, inspirada em San Andreas"
            className="absolute inset-0 h-full w-full object-cover object-right"
          />
          <div className="hero-shade absolute inset-0" />
          <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-36 md:pt-40">
            <div className="mb-5 inline-flex items-center gap-2 border border-primary/40 bg-background/50 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest">
              <span className="h-1.5 w-1.5 rounded-full bg-success" /> SA-MP · MoonLoader · v2.8.0
            </div>
            <h1 className="font-display text-7xl leading-[.95] sm:text-8xl">
              TOPZERA<span className="text-primary">.</span>
            </h1>
            <h2 className="mt-3 text-4xl leading-tight sm:text-5xl">
              SEU JOGO.
              <br />
              EM OUTRO <span className="text-primary">NÍVEL.</span>
            </h2>
            <p className="mt-5 max-w-[390px] text-base leading-relaxed text-muted-foreground">
              Menos repetição. Mais ação. O mod completo para transformar sua experiência no San
              Andreas Multiplayer.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg" className="h-12">
                <a href="#planos">
                  Escolher meu plano <ArrowUpRight />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 bg-background/40">
                <a href="#teste">
                  Testar grátis <ArrowRight />
                </a>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-success" /> Acesso protegido
              </span>
              <span className="flex items-center gap-1.5">
                <Zap className="size-4 text-accent" /> Liberação automática
              </span>
              <span className="flex items-center gap-1.5">
                <Monitor className="size-4" /> Feito para SA-MP
              </span>
            </div>
          </div>
        </section>
        <div className="border-b bg-card">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-5">
            <span className="font-display text-xl">O PRÓXIMO NÍVEL COMEÇA AQUI</span>
            <div className="flex flex-wrap gap-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <span className="flex items-center gap-2">
                <Gamepad2 className="size-4 text-primary" /> Um mod. Tudo que importa.
              </span>
              <span className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" /> Seu nick, seu acesso.
              </span>
            </div>
          </div>
        </div>
        <section id="recursos" className="mx-auto max-w-7xl px-5 py-16">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                POTÊNCIA NO SEU JOGO
              </p>
              <h2 className="mt-2 text-4xl md:text-5xl">MENOS CLIQUES. MAIS TOPZERA.</h2>
            </div>
            <span className="hidden text-xs text-muted-foreground md:block">01 — RECURSOS</span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <article
                key={f.title}
                className="group rounded border bg-card p-6 transition-colors hover:border-primary/50"
              >
                <f.icon className="mb-6 size-7 text-primary" />
                <h3 className="text-2xl">{f.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="planos" className="border-y bg-card/30">
          <div className="mx-auto max-w-7xl px-5 py-16">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                SEU ACESSO AO TOPZERA
              </p>
              <h2 className="mt-2 text-5xl">ESCOLHA SEU PRÓXIMO NÍVEL.</h2>
              <p className="mt-3 text-muted-foreground">
                Todos os recursos. Sem limitações. No tempo que você escolher.
              </p>
            </div>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {plans.map((p, i) => (
                <article
                  key={p.id}
                  className={`relative rounded border bg-card p-7 ${i === 1 ? "border-primary glow" : ""}`}
                >
                  {i === 1 && (
                    <span className="absolute inset-x-0 -top-3 mx-auto w-fit bg-primary px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
                      MAIS ESCOLHIDO
                    </span>
                  )}
                  <div className="flex items-center justify-between">
                    <h3 className="text-3xl uppercase">{p.name}</h3>
                    {i === 2 ? (
                      <InfinityIcon className="size-5 text-primary" />
                    ) : (
                      <Clock3 className="size-5 text-muted-foreground" />
                    )}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
                  <div className="my-6 flex items-baseline gap-1">
                    <span className="text-sm text-muted-foreground">R$</span>
                    <strong className="text-5xl font-semibold">{formatPrice(p.price_cents)}</strong>
                    <span className="ml-1 text-xs text-muted-foreground">
                      {p.duration_days ? "/ período" : "/ uma vez"}
                    </span>
                  </div>
                  <ul className="space-y-3 border-t pt-6">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-center gap-2 text-sm">
                        <Check className="size-4 text-success" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button
                    onClick={() => setSelected(p)}
                    variant={i === 1 ? "default" : "secondary"}
                    className="mt-7 h-11 w-full"
                  >
                    {i === 2 ? "Garantir acesso permanente" : "Escolher plano"}
                    <ArrowUpRight />
                  </Button>
                </article>
              ))}
            </div>
            <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              <LockKeyhole className="size-3.5" /> Pagamento seguro com Mercado Pago · Pix, cartão e
              boleto
            </p>
          </div>
        </section>
        <section
          id="teste"
          className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2"
        >
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
              <Gift className="size-4" /> PRIMEIRO, EXPERIMENTE
            </p>
            <h2 className="mt-3 text-5xl">
              3 DIAS GRÁTIS.
              <br />O JOGO É SEU.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
              Conheça o Topzera antes de escolher seu plano. Todos os recursos disponíveis por 3
              dias, sem cartão de crédito.
            </p>
          </div>
          <div className="border-l-2 border-accent pl-6">
            <label htmlFor="trial-nick" className="text-sm font-semibold">
              Seu nick no SA-MP
            </label>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <Input
                id="trial-nick"
                placeholder="Nome_Sobrenome"
                value={trialNick}
                onChange={(e) => setTrialNick(e.target.value)}
                className="h-11"
              />
              <Button disabled={busy} onClick={startTrial} size="lg" className="h-11">
                Resgatar teste <ArrowRight />
              </Button>
            </div>
            {!session && (
              <p className="mt-3 text-xs text-muted-foreground">
                <Link to="/login" className="text-primary">
                  Entre na sua conta
                </Link>{" "}
                ou{" "}
                <Link to="/cadastro" className="text-primary">
                  cadastre-se
                </Link>{" "}
                para resgatar.
              </p>
            )}
            <p className="mt-3 text-xs text-muted-foreground">
              Um teste por conta, conexão e nick. Disponível apenas para novos nicks.
            </p>
          </div>
        </section>
        <section className="border-t">
          <div className="mx-auto max-w-7xl px-5 py-12">
            <h2 className="text-3xl">ANTES DE ENTRAR NO JOGO</h2>
            <div className="mt-6 grid gap-x-12 md:grid-cols-2">
              {[
                [
                  "Como meu acesso é liberado?",
                  "Após a confirmação do pagamento, seu nick entra automaticamente na whitelist. Pix e cartão normalmente são confirmados rapidamente; boleto pode levar mais tempo.",
                ],
                [
                  "O que preciso para usar o Topzera?",
                  "GTA San Andreas para PC, SA-MP e MoonLoader com as bibliotecas exigidas pelo mod. O Topzera foi desenvolvido para esse ambiente.",
                ],
                [
                  "O plano permanente precisa de renovação?",
                  "Não. O plano permanente libera acesso vitalício ao Topzera, sem cobrança recorrente.",
                ],
                [
                  "Posso renovar o meu plano?",
                  "Sim. Compre novamente usando sua conta e o mesmo nick. O novo período é acrescentado ao acesso existente.",
                ],
              ].map(([q, a]) => (
                <details key={q} className="border-b py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                    {q}
                    <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-5 py-7">
          <Link to="/" className="font-display text-2xl">
            TOP<span className="text-primary">ZERA</span>
          </Link>
          <p className="text-xs text-muted-foreground">
            © 2026 Topzera. Não afiliado à Rockstar Games.
          </p>
          <span className="text-xs text-muted-foreground">FEITO PARA QUEM JOGA.</span>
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
            <DialogTitle className="text-3xl">TOPZERA · {selected?.name}</DialogTitle>
            <DialogDescription>
              R$ {selected ? formatPrice(selected.price_cents) : ""} · Liberação após confirmação do
              pagamento.
            </DialogDescription>
          </DialogHeader>
          {session ? (
            <>
              <label htmlFor="purchase-nick" className="text-sm font-semibold">
                Nick que receberá o acesso
              </label>
              <Input
                id="purchase-nick"
                placeholder="Nome_Sobrenome"
                value={nick}
                onChange={(e) => setNick(e.target.value)}
              />
              <Button disabled={busy} onClick={purchase}>
                {busy ? "Abrindo pagamento..." : "Pagar com Mercado Pago"}
                <ArrowUpRight />
              </Button>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Entre na sua conta para vincular seu nick ao plano.
              </p>
              <Button asChild className="w-full">
                <Link to="/login">Entrar para comprar</Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link to="/cadastro">Criar conta</Link>
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
