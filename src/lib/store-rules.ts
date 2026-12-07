export const TRIAL_DAYS = 3;
export const EXTRA_NICK_CENTS = 250;
export const INITIAL_PLANS = [
  { name: "Principal", price_cents: 1499, duration_days: null, max_servers: 1, updates: false },
  { name: "Completo", price_cents: 2499, duration_days: null, max_servers: 2, updates: true },
] as const;
export function purchaseTotal(base: number, extra: number, count: number, included: number) {
  if (!Number.isInteger(count) || count < included || count > 4)
    throw new Error("Quantidade de nicks inválida.");
  return base + (count - included) * extra;
}
export function whitelistState(action: "block" | "unblock") {
  return { ativo: action === "unblock" };
}
export const nickPattern = /^[A-Za-z0-9_\[\].$()=@]{3,24}$/;
export function accessIsActive(active: boolean, expiry: string | null, now: number) {
  return active && (expiry === null || Date.parse(expiry) > now);
}
export function paymentMatches(status: string, cents: number, expected: number, currency: string) {
  return status === "approved" && cents === expected && currency === "BRL";
}
export function formatPrice(cents: number) {
  return (cents / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2 });
}
