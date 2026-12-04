import { createFileRoute } from "@tanstack/react-router";
import { nickPattern } from "@/lib/store-rules";
export const Route = createFileRoute("/api/public/check")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const nick = new URL(request.url).searchParams.get("nick");
        if (!nick || !nickPattern.test(nick)) return Response.json({ ok: false });
        try {
          const { publicDb } = await import("@/lib/public-db.server");
          const { data, error } = await publicDb().rpc("check_topzera_nick", { p_nick: nick });
          return Response.json(!error && data ? { ok: true, nick } : { ok: false }, {
            headers: { "Cache-Control": "no-store" },
          });
        } catch {
          return Response.json({ ok: false });
        }
      },
    },
  },
});
