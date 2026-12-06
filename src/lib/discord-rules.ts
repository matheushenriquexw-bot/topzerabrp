export const BRP_SERVERS = ["1", "3", "4", "5"] as const;
export type BrpServer = (typeof BRP_SERVERS)[number];
export function isBrpServer(value: string): value is BrpServer {
  return BRP_SERVERS.some((server) => server === value);
}
export function discordAvatar(id: string, avatar: string | null) {
  return avatar
    ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.${avatar.startsWith("a_") ? "gif" : "png"}?size=256`
    : `https://cdn.discordapp.com/embed/avatars/${Number((BigInt(id) >> 22n) % 6n)}.png`;
}
export const PIX_MINUTES = 30;
export function pixExpired(expiresAt: string | null, now: number) {
  return expiresAt !== null && Date.parse(expiresAt) <= now;
}
export function nickTotal(baseCents: number, nickCents: number, count: number, included: number) {
  if (!Number.isInteger(count) || count < 1 || count > 4) throw new Error("Escolha de 1 a 4 nicks.");
  return baseCents + Math.max(0, count - included) * nickCents;
}
