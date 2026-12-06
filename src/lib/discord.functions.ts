import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireDiscordAuth } from "./discord-auth";
import { discordAvatar } from "./discord-rules";
export const syncDiscordProfile = createServerFn({ method: "POST" })
  .middleware([requireDiscordAuth])
  .inputValidator(z.object({ providerToken: z.string().min(10).max(4096) }))
  .handler(async ({ data, context }) => {
    const response = await fetch("https://discord.com/api/v10/users/@me", {
      headers: { Authorization: `Bearer ${data.providerToken}` },
    });
    if (!response.ok) throw new Error("Não foi possível atualizar seu Discord. Entre novamente.");
    const discord = z.object({ id: z.string().regex(/^\d+$/), username: z.string().max(100),
      global_name: z.string().nullable(), avatar: z.string().nullable() }).parse(await response.json());
    const identity = context.discordUser.identities?.find((item) => item.provider === "discord");
    if (!identity || identity.id !== discord.id) throw new Error("A conta Discord não corresponde à sessão.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.from("profiles").update({
      discord_id: discord.id, discord_username: discord.username,
      display_name: discord.global_name || discord.username, avatar_url: discordAvatar(discord.id, discord.avatar),
    }).eq("id", context.userId);
    if (result.error) throw new Error(result.error.message);
    return { ok: true };
  });
