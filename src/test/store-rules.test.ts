import { describe, expect, it } from "vitest";
import {
  INITIAL_PLANS,
  TRIAL_DAYS,
  accessIsActive,
  paymentMatches,
  nickPattern,
} from "@/lib/store-rules";
describe("Topzera access rules", () => {
  it("7 days costs R$9.90", () => {
    expect(INITIAL_PLANS[0]).toEqual({ name: "7 dias", price_cents: 990, duration_days: 7 });
  });
  it("30 days costs R$24.90", () => {
    expect(INITIAL_PLANS[1]).toEqual({ name: "30 dias", price_cents: 2490, duration_days: 30 });
  });
  it("permanent costs R$69.90 with no expiry", () => {
    expect(INITIAL_PLANS[2]).toEqual({
      name: "Permanente",
      price_cents: 6990,
      duration_days: null,
    });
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
