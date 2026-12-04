import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { nickPattern } from "./store-rules";
import { readAll } from "./read-all";
const nick = z.string().regex(nickPattern, "Nick inválido. Use 3 a 24 caracteres, sem espaços.");
export const getPlans = createServerFn({ method: "GET" }).handler(async () => {
  const { publicDb } = await import("./public-db.server");
  const { data, error } = await publicDb()
    .from("store_plans")
    .select("*")
    .eq("published", true)
    .order("price_cents");
  if (error) throw new Error(error.message);
  return data;
});
export const getAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const [profile, roles, access, orders] = await Promise.all([
      context.supabase.from("profiles").select("*").eq("id", context.userId).single(),
      context.supabase.from("user_roles").select("role").eq("user_id", context.userId),
      context.supabase.from("cloud_whitelist").select("*").eq("user_id", context.userId),
      context.supabase
        .from("store_orders")
        .select("*")
        .eq("user_id", context.userId)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);
    return {
      profile: profile.data,
      admin: roles.data?.some((r) => r.role === "admin") ?? false,
      access: access.data ?? [],
      orders: orders.data ?? [],
    };
  });
export const claimTrial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ nick }))
  .handler(async ({ data, context }) => {
    const req = getRequest();
    const ip = req.headers.get("cf-connecting-ip");
    if (!ip)
      throw new Error(
        "O teste gratuito está disponível no site publicado. Não foi possível verificar sua conexão.",
      );
    const secret = process.env["LOVABLE_API_KEY"];
    if (!secret) throw new Error("Serviço indisponível");
    const bytes = new TextEncoder().encode(`${secret}:${ip}`);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.rpc("claim_store_trial", {
      p_user: context.userId,
      p_nick: data.nick,
      p_ip: hash,
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
export const checkout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ nick, planId: z.string().uuid(), origin: z.string().max(300) }))
  .handler(async ({ data, context }) => {
    const { data: plan, error } = await context.supabase
      .from("store_plans")
      .select("*")
      .eq("id", data.planId)
      .eq("published", true)
      .single();
    if (error || !plan) throw new Error("Plano indisponível");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const existing = await supabaseAdmin
      .from("cloud_whitelist")
      .select("user_id")
      .ilike("nick", data.nick.replaceAll("_", "\\_"))
      .maybeSingle();
    if (existing.error) throw new Error(existing.error.message);
    if (existing.data && existing.data.user_id !== context.userId)
      throw new Error("Este nick pertence a outra conta.");
    const { data: order, error: oe } = await supabaseAdmin
      .from("store_orders")
      .insert({
        user_id: context.userId,
        plan_id: plan.id,
        nick: data.nick,
        plan_name: plan.name,
        price_cents: plan.price_cents,
      })
      .select()
      .single();
    if (oe || !order) throw new Error(oe?.message ?? "Não foi possível criar o pedido");
    const published = "https://project--1319b015-4514-43f8-97c0-f1bbbc7511f2.lovable.app";
    const origin = data.origin === published ? data.origin : published;
    const { mercado } = await import("./payments.server");
    const p = await mercado(
      "checkout/preferences",
      {
        items: [
          {
            title: `Topzera — ${plan.name}`,
            quantity: 1,
            unit_price: plan.price_cents / 100,
            currency_id: "BRL",
          },
        ],
        external_reference: order.id,
        notification_url: `https://project--1319b015-4514-43f8-97c0-f1bbbc7511f2${new URL(getRequest().url).hostname === "localhost" ? "-dev" : ""}.lovable.app/api/public/mercadopago-webhook`,
        back_urls: {
          success: `${origin}/conta`,
          pending: `${origin}/conta`,
          failure: `${origin}/conta`,
        },
        auto_return: "approved",
      },
      `order-${order.id}-1`,
    );
    if (!p?.init_point) throw new Error("Não foi possível abrir o pagamento");
    await supabaseAdmin.from("store_orders").update({ preference_id: p.id }).eq("id", order.id);
    return { url: String(p.init_point) };
  });
export const syncOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ orderId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase
      .from("store_orders")
      .select("id")
      .eq("id", data.orderId)
      .eq("user_id", context.userId)
      .single();
    if (!order) throw new Error("Pedido não encontrado");
    const { mercado, confirmPayment } = await import("./payments.server");
    const result = await mercado(
      `v1/payments/search?external_reference=${order.id}&sort=date_created&criteria=desc`,
    );
    for (const p of result?.results ?? []) {
      if (["approved", "refunded", "charged_back"].includes(p.status))
        await confirmPayment(String(p.id));
    }
    return { ok: true };
  });
export const getAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso exclusivo para administradores.");
    const [wl, orders, profiles, roles] = await Promise.all([
      readAll((from, to) =>
        context.supabase
          .from("cloud_whitelist")
          .select("*")
          .order("data_liberacao", { ascending: false })
          .order("id")
          .range(from, to),
      ),
      readAll((from, to) =>
        context.supabase
          .from("store_orders")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .range(from, to),
      ),
      readAll((from, to) =>
        context.supabase.from("profiles").select("*").order("id").range(from, to),
      ),
      readAll((from, to) =>
        context.supabase
          .from("user_roles")
          .select("*")
          .eq("role", "admin")
          .order("id")
          .range(from, to),
      ),
    ]);
    return {
      whitelist: wl,
      orders,
      profiles,
      roles,
      connected: Boolean(process.env["MERCADOPAGO_CONNECTION_KEY"]),
    };
  });
export const adminAction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.discriminatedUnion("action", [
      z.object({
        action: z.literal("add"),
        nick,
        days: z.number().int().min(1).max(3650).nullable(),
      }),
      z.object({ action: z.literal("revoke"), id: z.number() }),
      z.object({ action: z.literal("role"), userId: z.string().uuid(), grant: z.boolean() }),
    ]),
  )
  .handler(async ({ data, context }) => {
    const role = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (!role.data) throw new Error("Acesso negado");
    if (data.action === "role") {
      if (data.userId === context.userId && !data.grant)
        throw new Error("Você não pode remover seu próprio acesso.");
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const r = data.grant
        ? await supabaseAdmin
            .from("user_roles")
            .upsert({ user_id: data.userId, role: "admin" }, { onConflict: "user_id,role" })
        : await supabaseAdmin
            .from("user_roles")
            .delete()
            .eq("user_id", data.userId)
            .eq("role", "admin");
      if (r.error) throw new Error(r.error.message);
    } else if (data.action === "revoke") {
      const r = await context.supabase
        .from("cloud_whitelist")
        .update({ ativo: false })
        .eq("id", data.id);
      if (r.error) throw new Error(r.error.message);
    } else {
      const r = await context.supabase.from("cloud_whitelist").insert({
        nick: data.nick,
        produto: "Liberação manual",
        pago: false,
        ativo: true,
        expires_at: data.days ? new Date(Date.now() + data.days * 86400000).toISOString() : null,
      });
      if (r.error) throw new Error(r.error.message);
    }
    return { ok: true };
  });
