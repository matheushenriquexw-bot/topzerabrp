import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";

export function Header() {
  const { session } = useSession();
  return (
    <header className="absolute inset-x-0 top-0 z-30 border-b border-white/10 bg-[#090b10]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
        <Link to="/" className="group flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg border border-primary/40 bg-primary/10 font-display text-xl text-primary transition group-hover:bg-primary group-hover:text-white">T</span>
          <span className="font-display text-3xl tracking-wider text-white">TOP<span className="text-primary">ZERA</span></span>
        </Link>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="/#recursos" className="text-xs font-bold uppercase tracking-[.16em] text-white/60 transition hover:text-white">Recursos</a>
          <a href="/#planos" className="text-xs font-bold uppercase tracking-[.16em] text-white/60 transition hover:text-white">Planos</a>
          <a href="/#teste" className="text-xs font-bold uppercase tracking-[.16em] text-white/60 transition hover:text-white">Teste grátis</a>
        </nav>
        <div className="flex items-center gap-2">
          {session ? (
            <Button asChild variant="secondary" className="rounded-lg font-bold">
              <Link to="/conta">Minha conta <ArrowUpRight className="ml-1 size-4" /></Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="hidden text-white hover:bg-white/10 hover:text-white sm:inline-flex">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild className="rounded-lg font-bold">
                <Link to="/cadastro">Criar conta <ArrowUpRight className="ml-1 size-4" /></Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
