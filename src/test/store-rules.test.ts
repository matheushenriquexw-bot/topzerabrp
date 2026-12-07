import { describe, expect, it } from "vitest";
import {
  INITIAL_PLANS,
  EXTRA_NICK_CENTS,
  purchaseTotal,
  whitelistState,
  TRIAL_DAYS,
  accessIsActive,
  paymentMatches,
  nickPattern,
} from "@/lib/store-rules";
describe("Topzera access rules", () => {
  it("Principal costs R$14.99 and includes one permanent nick without updates", () => {
    expect(INITIAL_PLANS[0]).toEqual({ name: "Principal", price_cents: 1499, duration_days: null, max_servers: 1, updates: false });
  });
  it("Completo costs R$24.99 and includes two permanent nicks with updates", () => {
    expect(INITIAL_PLANS[1]).toEqual({ name: "Completo", price_cents: 2499, duration_days: null, max_servers: 2, updates: true });
  });
  it("each additional nick costs R$2.50 in Principal", () => {
    expect(EXTRA_NICK_CENTS).toBe(250);
    expect(purchaseTotal(1499, EXTRA_NICK_CENTS, 1, 1)).toBe(1499);
    expect(purchaseTotal(1499, EXTRA_NICK_CENTS, 2, 1)).toBe(1749);
    expect(purchaseTotal(1499, EXTRA_NICK_CENTS, 4, 1)).toBe(2249);
  });
  it("Completo includes two nicks before charging extras", () => {
    expect(purchaseTotal(2499, EXTRA_NICK_CENTS, 2, 2)).toBe(2499);
    expect(purchaseTotal(2499, EXTRA_NICK_CENTS, 3, 2)).toBe(2749);
    expect(purchaseTotal(2499, EXTRA_NICK_CENTS, 4, 2)).toBe(2999);
  });
  it("rejects invalid capacity rather than undercharging", () => {
    for (const count of [0, 1.5, 5]) expect(() => purchaseTotal(1499, 250, count, 1)).toThrow();
    expect(() => purchaseTotal(2499, 250, 1, 2)).toThrow();
  });
  it("blocking disables access", () => expect(whitelistState("block")).toEqual({ ativo: false }));
  it("unblocking restores active state without changing expiry", () => {
    expect(whitelistState("unblock")).toEqual({ ativo: true });
    expect(accessIsActive(whitelistState("unblock").ativo, null, Date.now())).toBe(true);
    expect(accessIsActive(whitelistState("unblock").ativo, "2026-12-01T00:00:00Z", Date.parse("2026-12-07T00:00:00Z"))).toBe(false);
  });
  it("trial lasts three days", () => expect(TRIAL_DAYS).toBe(3));
  it("expired access fails closed", () => {
    expect(accessIsActive(true, "2026-12-04T00:00:00Z", Date.parse("2026-12-04T01:00:00Z"))).toBe(
      false,
    );
  });
  it("revoked permanent access is denied", () =>
    expect(accessIsActive(false, null, Date.now())).toBe(false));
  it("payment requires approved status, exact cents and BRL", () => {
    expect(paymentMatches("approved", 990, 990, "BRL")).toBe(true);
    expect(paymentMatches("pending", 990, 990, "BRL")).toBe(false);
    expect(paymentMatches("approved", 989, 990, "BRL")).toBe(false);
    expect(paymentMatches("approved", 990, 990, "USD")).toBe(false);
  });
  it("rejects empty or malformed nicks", () => {
    expect(nickPattern.test("Nome_Sobrenome")).toBe(true);
    expect(nickPattern.test("")).toBe(false);
    expect(nickPattern.test("Nome Sobrenome")).toBe(false);
  });
});
