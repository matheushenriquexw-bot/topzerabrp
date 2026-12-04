import { createFileRoute } from "@tanstack/react-router";
import { AdminScreen, adminOptions } from "@/components/topzera/AdminScreen";
import { pageHead } from "@/lib/seo";
export const Route = createFileRoute("/_authenticated/admin/whitelist")({
  head: () => pageHead("Admin — Whitelist", "Administração Topzera: whitelist."),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOptions),
  component: () => <AdminScreen view="whitelist" />,
});
