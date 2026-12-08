import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen, adminOptions } from "@/components/topzera/AdminScreen";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/_authenticated/admin/testes")({
  head: () => pageHead("Admin — Testes", "Administração Topzera: testes."),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOptions),
  component: () => <AdminScreen view="testes" />,
});
