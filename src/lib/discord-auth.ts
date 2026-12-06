import { createMiddleware } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
// Session identity is validated by Supabase, never granted by browser state.
export const requireDiscordAuth = createMiddleware({ type: "function" })
  .middleware([requireSupabaseAuth])
  .server(async ({ context, next }) => {
    const { data, error } = await context.supabase.auth.getUser();
    const user = data.user;
    if (error || !user || user.app_metadata["provider"] !== "discord" ||
      !user.identities?.some((identity) => identity.provider === "discord")) {
      throw new Error("Entre com Discord para continuar.");
    }
    return next({ context: { ...context, discordUser: user } });
  });
