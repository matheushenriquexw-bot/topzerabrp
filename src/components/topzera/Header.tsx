import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
export function Header() {
  const { session } = useSession();
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
        <Link to="/" className="font-display text-3xl tracking-wider">
          TOP<span className="text-primary">ZERA</span>
        </Link>
        <nav className="flex items-center gap-2">
          {session ? (
            <Button asChild variant="secondary">
              <Link to="/conta">Minha conta</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost">
                <Link to="/login">Entrar</Link>
              </Button>
              <Button asChild>
                <Link to="/cadastro">Criar conta</Link>
              </Button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
