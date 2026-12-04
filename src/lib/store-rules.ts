export const TRIAL_DAYS = 3;
export const INITIAL_PLANS = [
  { name: "7 dias", price_cents: 990, duration_days: 7 },
  { name: "30 dias", price_cents: 2490, duration_days: 30 },
  { name: "Permanente", price_cents: 6990, duration_days: null },
] as const;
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
