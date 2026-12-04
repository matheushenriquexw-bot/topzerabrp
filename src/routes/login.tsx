import { createFileRoute } from "@tanstack/react-router";
import { AuthCard } from "@/components/topzera/AuthCard";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/login")({
  head: () =>
    pageHead("Entrar", "Acesse sua conta Topzera para comprar planos e gerenciar sua whitelist."),
  component: () => <AuthCard mode="login" />,
});
