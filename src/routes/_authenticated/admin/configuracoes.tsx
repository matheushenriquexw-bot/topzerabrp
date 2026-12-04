import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen, adminOptions } from "@/components/topzera/AdminScreen";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/_authenticated/admin/configuracoes")({
  head: () => pageHead("Admin — Configurações", "Administração Topzera: configurações."),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOptions),
  component: () => <AdminScreen view="configuracoes" />,
});
