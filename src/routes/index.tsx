import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import {
  ArrowRight, ArrowUpRight, Check, ShieldCheck, Zap, Gamepad2, Crosshair,
  Package, Wrench, Gift, Clock3, Infinity as InfinityIcon, ChevronDown,
  LockKeyhole, Monitor, Menu, X, Sparkles, CircleHelp,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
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
      "Conheça o Topzera para SA-MP: ferramentas, automação e acesso seguro. Experimente grátis por 3 dias.",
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
  { icon: Crosshair, number: "01", title: "Equipar membros", text: "Equipe sua organização e gerencie kits com poucos comandos." },
  { icon: Package, number: "02", title: "Cofre & Caixa Farm", text: "Organize recursos e automatize tarefas repetitivas do dia a dia." },
  { icon: Zap, number: "03", title: "Auto Fabricar", text: "Configure produção, quantidades e destinos em um só lugar." },
  { icon: Wrench, number: "04", title: "Controle completo", text: "Atalhos, notificações e configurações no seu ritmo." },
];

const faqs = [
  ["Como meu acesso é liberado?", "Após a confirmação do pagamento pelo Mercado Pago, seu nick é liberado automaticamente. Pagamentos pendentes só liberam o acesso depois da confirmação."],
  ["O que preciso para usar o Topzera?", "Você precisa de GTA San Andreas para PC, SA-MP e MoonLoader, além das bibliotecas exigidas pelo mod."],
  ["O plano permanente tem renovação?", "Não. O plano permanente é uma compra única e não gera cobranças recorrentes."],
  ["Posso renovar meu acesso?", "Sim. Entre na sua conta e compre novamente usando o mesmo nick. A disponibilidade e as condições são exibidas no checkout."],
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
  const [mobileOpen, setMobileOpen] = useState(false);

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
      <main className="overflow-hidden">
        <section className="relative isolate min-h-[720px] border-b border-white/10 bg-[#090b10]">
          <img src={cover.url} alt="Cenário urbano inspirado em San Andreas" className="absolute inset-0 -z-20 h-full w-full object-cover object-center opacity-65" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,#090b10_0%,rgba(9,11,16,.94)_28%,rgba(9,11,16,.55)_68%,rgba(9,11,16,.25)_100%)]" />
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,#090b10_0%,transparent_45%)]" />
          <div className="mx-auto flex min-h-[720px] max-w-7xl items-center px-5 pb-20 pt-32">
            <div className="max-w-2xl">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[.2em] text-orange-300">
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" />
                SA-MP · MoonLoader · Versão 2.8
              </div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[.35em] text-white/55">Sua experiência, elevada</p>
              <h1 className="font-display text-7xl leading-[.88] tracking-wide text-white sm:text-8xl md:text-9xl">
                JOGUE NO<br /><span className="text-primary">SEU NÍVEL.</span>
              </h1>
              <p className="mt-7 max-w-lg text-base leading-7 text-white/70 sm:text-lg">
                Menos tarefas repetitivas. Mais tempo para jogar. Tenha as ferramentas do Topzera em uma experiência simples, rápida e segura.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-lg px-6 font-bold shadow-lg shadow-primary/20">
                  <a href="#planos">Ver planos <ArrowUpRight className="ml-2 size-4" /></a>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-12 rounded-lg border-white/25 bg-white/5 px-6 text-white hover:bg-white/10">
                  <a href="#teste">Experimentar grátis <ArrowRight className="ml-2 size-4" /></a>
                </Button>
              </div>
              <div className="mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-6">
                <div><ShieldCheck className="mb-2 size-5 text-emerald-400" /><p className="text-xs font-semibold text-white">Acesso protegido</p></div>
                <div><Zap className="mb-2 size-5 text-orange-300" /><p className="text-xs font-semibold text-white">Liberação automática</p></div>
                <div><Monitor className="mb-2 size-5 text-white/70" /><p className="text-xs font-semibold text-white">Feito para SA-MP</p></div>
              </div>
            </div>
          </div>
          <div className="absolute bottom-0 right-0 hidden h-1 w-1/3 bg-primary md:block" />
        </section>

        <section className="border-b border-white/10 bg-[#10131a]">
          <div className="mx-auto grid max-w-7xl gap-5 px-5 py-7 sm:grid-cols-3">
            <div className="flex items-center gap-3"><Gamepad2 className="size-5 text-primary" /><div><p className="text-sm font-bold text-white">Tudo em um só lugar</p><p className="text-xs text-white/50">Ferramentas organizadas</p></div></div>
            <div className="flex items-center gap-3"><LockKeyhole className="size-5 text-primary" /><div><p className="text-sm font-bold text-white">Compra protegida</p><p className="text-xs text-white/50">Pagamento processado pelo Mercado Pago</p></div></div>
            <div className="flex items-center gap-3"><Sparkles className="size-5 text-primary" /><div><p className="text-sm font-bold text-white">Experimente primeiro</p><p className="text-xs text-white/50">3 dias grátis para novos usuários</p></div></div>
          </div>
        </section>

        <section id="recursos" className="mx-auto max-w-7xl px-5 py-20 md:py-24">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">Feito para jogar melhor</p>
              <h2 className="mt-3 text-5xl leading-none text-white md:text-6xl">MENOS CLIQUES.<br />MAIS <span className="text-primary">AÇÃO.</span></h2>
            </div>
            <p className="max-w-sm text-sm leading-6 text-white/55">Recursos pensados para simplificar sua rotina no servidor e deixar você focado no que realmente importa.</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((f) => (
              <article key={f.number} className="group rounded-xl border border-white/10 bg-[#11151d] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:bg-[#171c26]">
                <div className="flex items-center justify-between"><f.icon className="size-7 text-primary" /><span className="font-mono text-xs text-white/25">{f.number}</span></div>
                <h3 className="mt-8 text-2xl text-white">{f.title}</h3>
                <p className="mt-3 text-sm leading-6 text-white/55">{f.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="planos" className="border-y border-white/10 bg-[#0d1016]">
          <div className="mx-auto max-w-7xl px-5 py-20 md:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[.25em] text-primary">Acesso Topzera</p>
              <h2 className="mt-3 text-5xl leading-none text-white md:text-6xl">ESCOLHA SEU PLANO.</h2>
              <p className="mt-4 text-sm leading-6 text-white/55">Preços e condições apresentados diretamente pela loja. Sem surpresas no checkout.</p>
            </div>
            <div className="mt-12 grid items-stretch gap-5 md:grid-cols-3">
              {plans.map((p, i) => (
                <article key={p.id} className={`relative flex flex-col rounded-2xl border bg-[#141923] p-7 ${i === 1 ? "border-primary shadow-[0_0_45px_-20px_var(--primary)] md:-translate-y-2" : "border-white/10"}`}>
                  {i === 1 && <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-1.5 text-[10px] font-extrabold uppercase tracking-[.18em] text-white">Mais escolhido</span>}
                  <div className="flex items-center justify-between">
                    <h3 className="text-2xl uppercase text-white">{p.name}</h3>
                    {p.duration_days ? <Clock3 className="size-5 text-primary" /> : <InfinityIcon className="size-5 text-primary" />}
                  </div>
                  <p className="mt-3 min-h-10 text-sm leading-5 text-white/50">{p.description}</p>
                  <div className="mt-7 flex items-baseline gap-1"><span className="text-sm text-white/50">R$</span><strong className="text-5xl font-bold tracking-tight text-white">{formatPrice(p.price_cents)}</strong></div>
                  <p className="mt-1 text-xs text-white/40">{p.duration_days ? `Acesso por ${p.duration_days} dias` : "Pagamento único · vitalício"}</p>
                  <div className="my-7 h-px bg-white/10" />
                  <ul className="flex-1 space-y-3">
                    {p.features.map((f) => <li key={f} className="flex gap-2 text-sm text-white/75"><Check className="mt-0.5 size-4 shrink-0 text-emerald-400" />{f}</li>)}
                  </ul>
                  <Button onClick={() => { setSelected(p); setNick(""); }} variant={i === 1 ? "default" : "secondary"} className="mt-8 h-12 w-full rounded-lg font-bold">
                    Escolher plano <ArrowUpRight className="ml-2 size-4" />
                  </Button>
                </article>
              ))}
            </div>
            <p className="mt-8 flex items-center justify-center gap-2 text-xs text-white/40"><LockKeyhole className="size-3.5" /> Pagamento seguro via Mercado Pago · Pix, cartão e boleto conforme disponibilidade</p>
          </div>
        </section>

        <section id="teste" className="mx-auto max-w-7xl px-5 py-20 md:py-24">
          <div className="relative overflow-hidden rounded-2xl border border-orange-400/25 bg-[linear-gradient(120deg,#21150f_0%,#17151a_55%,#11151d_100%)] p-7 md:p-12">
            <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-orange-500/10 blur-3xl" />
            <div className="relative grid items-center gap-10 md:grid-cols-[1fr_420px]">
              <div>
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[.25em] text-orange-300"><Gift className="size-4" /> Conheça antes de comprar</p>
                <h2 className="mt-4 text-5xl leading-none text-white md:text-6xl">3 DIAS<br /><span className="text-orange-300">POR NOSSA CONTA.</span></h2>
                <p className="mt-5 max-w-lg text-sm leading-6 text-white/60">Experimente os recursos do Topzera por 3 dias, sem cartão de crédito. O teste está sujeito à elegibilidade e é limitado a uma utilização por conta, conexão e nick.</p>
              </div>
              <div className="rounded-xl border border-white/10 bg-black/25 p-6 backdrop-blur">
                <label htmlFor="trial-nick" className="text-sm font-semibold text-white">Seu nick no SA-MP</label>
                <Input id="trial-nick" placeholder="Nome_Sobrenome" value={trialNick} onChange={(e) => setTrialNick(e.target.value)} className="mt-3 h-12 border-white/15 bg-white/5 text-white placeholder:text-white/30" />
                <Button disabled={busy} onClick={startTrial} size="lg" className="mt-3 h-12 w-full font-bold">Resgatar teste grátis <ArrowRight className="ml-2 size-4" /></Button>
                {!session && <p className="mt-3 text-center text-xs text-white/45"><Link to="/login" className="text-primary underline">Entre na sua conta</Link> ou <Link to="/cadastro" className="text-primary underline">crie uma conta</Link> para continuar.</p>}
                <p className="mt-3 text-center text-[11px] text-white/35">Sem cartão · Sem cobrança automática</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-white/10 bg-[#0d1016]">
          <div className="mx-auto max-w-4xl px-5 py-16 md:py-20">
            <div className="text-center"><CircleHelp className="mx-auto size-6 text-primary" /><p className="mt-3 text-xs font-bold uppercase tracking-[.25em] text-primary">Dúvidas frequentes</p><h2 className="mt-2 text-4xl text-white md:text-5xl">ANTES DE COMEÇAR.</h2></div>
            <div className="mt-9">
              {faqs.map(([q, a]) => <details key={q} className="group border-b border-white/10 py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-white">{q}<ChevronDown className="size-4 shrink-0 text-primary transition-transform group-open:rotate-180" /></summary><p className="mt-3 max-w-3xl text-sm leading-6 text-white/55">{a}</p></details>)}
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/10 bg-[#080a0f]">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className="font-display text-3xl tracking-wider text-white">TOP<span className="text-primary">ZERA</span></Link>
          <p className="text-xs text-white/35">© {new Date().getFullYear()} Topzera. Não afiliado à Rockstar Games.</p>
          <a href="#planos" className="text-xs font-bold uppercase tracking-widest text-white/60 transition hover:text-primary">Voltar aos planos ↑</a>
        </div>
      </footer>

      <Dialog open={!!selected} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="border-white/10 bg-[#141923] text-white">
          <DialogHeader>
            <DialogTitle className="text-3xl">TOPZERA · {selected?.name}</DialogTitle>
            <DialogDescription className="text-white/55">R$ {selected ? formatPrice(selected.price_cents) : ""} · A liberação acontece após a confirmação do pagamento.</DialogDescription>
          </DialogHeader>
          {session ? (
            <>
              <label htmlFor="purchase-nick" className="text-sm font-semibold">Nick que receberá o acesso</label>
              <Input id="purchase-nick" placeholder="Nome_Sobrenome" value={nick} onChange={(e) => setNick(e.target.value)} className="border-white/15 bg-white/5" />
              <Button disabled={busy} onClick={purchase} className="w-full">{busy ? "Abrindo pagamento..." : "Continuar para Mercado Pago"} <ArrowUpRight className="ml-2 size-4" /></Button>
            </>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-white/55">Entre na sua conta para vincular seu nick ao plano.</p>
              <Button asChild className="w-full"><Link to="/login">Entrar para comprar</Link></Button>
              <Button asChild variant="outline" className="w-full"><Link to="/cadastro">Criar conta</Link></Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
