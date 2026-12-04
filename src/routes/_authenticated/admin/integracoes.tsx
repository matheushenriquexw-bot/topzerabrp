import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen, adminOptions } from "@/components/topzera/AdminScreen";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/_authenticated/admin/integracoes")({
  head: () => pageHead("Admin — Integrações", "Administração Topzera: integrações."),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOptions),
  component: () => <AdminScreen view="integracoes" />,
});
