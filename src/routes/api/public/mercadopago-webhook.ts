import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/api/public/mercadopago-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const u = new URL(request.url);
        const id =
          u.searchParams.get("type") === "payment"
            ? u.searchParams.get("data.id")
            : u.searchParams.get("topic") === "payment"
              ? u.searchParams.get("id")
              : null;
        if (!id || !/^\d+$/.test(id)) return new Response("ok");
        try {
          const { confirmPayment } = await import("@/lib/payments.server");
          await confirmPayment(id);
          return new Response("ok");
        } catch (e) {
          console.error(e);
          return new Response("Falha ao confirmar", { status: 500 });
        }
      },
    },
  },
});
