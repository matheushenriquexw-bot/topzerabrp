import { createFileRoute } from "@tanstack/react-router";
import { AuthCard } from "@/components/topzera/AuthCard";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/cadastro")({
  head: () => pageHead("Criar conta", "Crie sua conta Topzera para liberar o mod no seu nick."),
  component: () => <AuthCard mode="cadastro" />,
});
