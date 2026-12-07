import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, LogOut, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DiscordButton } from "./DiscordButton";
import { useSession } from "@/hooks/use-session";
import { useSignOut } from "@/hooks/use-sign-out";
import { getAccount } from "@/lib/store.functions";
export function Header() {
  const { session, ready } = useSession();
  const signOut = useSignOut();
  const { data } = useQuery({
    queryKey: ["account"],
    queryFn: () => getAccount(),
    enabled: !!session,
  });
  const name =
    data?.profile?.display_name ||
    String(
      session?.user.user_metadata["full_name"] ?? session?.user.user_metadata["name"] ?? "Jogador",
    );
  const avatar = data?.profile?.avatar_url || session?.user.user_metadata["avatar_url"];
  return (
    <header className="border-b bg-card/40">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link to="/" className="font-display text-3xl">
          TOP<span className="text-primary">ZERA</span>
        </Link>
        <nav className="flex min-w-0 items-center gap-3" aria-label="Conta">
          {!ready ? (
            <div className="h-10 w-32" />
          ) : session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="h-12 max-w-64 gap-3 px-2"
                  aria-label="Abrir perfil Discord"
                >
                  <Avatar className="size-9 border">
                    <AvatarImage src={typeof avatar === "string" ? avatar : undefined} alt={name} />
                    <AvatarFallback>{name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <span className="hidden min-w-0 truncate text-sm sm:block">{name}</span>
                  <ChevronDown className="size-4 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link to="/conta">
                    <UserRound /> Minha conta
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={signOut}>
                  <LogOut /> Sair / trocar Discord
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <DiscordButton />
          )}
        </nav>
      </div>
    </header>
  );
}
