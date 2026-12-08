import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen, adminOptions } from "@/components/topzera/AdminScreen";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/_authenticated/admin/arquivos")({
  head: () => pageHead("Admin — Arquivos", "Administração Topzera: arquivos."),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOptions),
  component: () => <AdminScreen view="arquivos" />,
});
