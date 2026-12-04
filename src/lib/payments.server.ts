import { supabaseAdmin } from "@/integrations/supabase/client.server";
export async function mercado(path: string, body?: unknown, key?: string) {
  const token = process.env["LOVABLE_API_KEY"];
  const connection = process.env["MERCADOPAGO_CONNECTION_KEY"];
  if (!token || !connection) throw new Error("Mercado Pago não configurado.");
  const r = await fetch(`https://connector-gateway.lovable.dev/mercadopago/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "X-Connection-Api-Key": connection,
      "Content-Type": "application/json",
      ...(key ? { "X-Idempotency-Key": key } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!r.ok) {
    const text = await r.text();
    console.error(`Mercado Pago [${r.status}]: ${text}`);
    if (r.status === 404) return null;
    throw new Error(`Mercado Pago [${r.status}]: ${text}`);
  }
  return r.json();
}
export async function confirmPayment(id: string) {
  if (!/^\d+$/.test(id)) return;
  const p = await mercado(`v1/payments/${id}`);
  if (
    !p ||
    typeof p.external_reference !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(p.external_reference)
  )
    return;
  const { error } = await supabaseAdmin.rpc("confirm_store_payment", {
    p_order: p.external_reference,
    p_payment: String(p.id),
    p_status: p.status,
    p_cents: Math.round(Number(p.transaction_amount) * 100),
    p_currency: p.currency_id,
  });
  if (error) throw new Error(error.message);
}
