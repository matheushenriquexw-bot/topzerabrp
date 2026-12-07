import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { manageWhitelist } from "@/lib/admin-whitelist.server";
function fixture(admin: boolean) {
  const rows = new Map([[42, { ativo: true }], [43, { ativo: true }]]);
  let mode = ""; let patch = { ativo: true }; let selected = 0;
  const chain = {
    delete: vi.fn(() => { mode = "delete"; return chain; }),
    update: vi.fn((value: { ativo: boolean }) => { mode = "update"; patch = value; return chain; }),
    eq: vi.fn((key: string, id: number) => { if (key !== "id") throw new Error("Expected id"); selected = id; return chain; }),
    select: vi.fn(() => chain),
    single: vi.fn(async () => { if (!rows.has(selected)) return { data: null, error: { message: "Missing row" } }; if (mode === "delete") rows.delete(selected); else rows.set(selected, patch); return { data: { id: selected }, error: null }; }),
  };
  const db = { rpc: vi.fn(async () => ({ data: admin, error: null })), from: vi.fn(() => chain) };
  return { db, rows, client: db as unknown as SupabaseClient<Database> };
}
describe("Whitelist administration", () => {
  it("denies non-admin deletion before accessing rows", async () => {
    const f = fixture(false);
    await expect(manageWhitelist(f.client, "user-123", "delete", 42)).rejects.toThrow("Acesso negado");
    expect(f.db.from).not.toHaveBeenCalled(); expect(f.rows.has(42)).toBe(true);
  });
  it("admin deletes only the selected whitelist, never payment history", async () => {
    const f = fixture(true); await manageWhitelist(f.client, "admin-123", "delete", 42);
    expect(f.rows.has(42)).toBe(false); expect(f.rows.has(43)).toBe(true);
    expect(f.db.from).toHaveBeenCalledExactlyOnceWith("cloud_whitelist");
    expect(f.db.rpc).toHaveBeenCalledWith("has_role", { _user_id: "admin-123", _role: "admin" });
  });
  it("admin can block and unblock the same row", async () => {
    const f = fixture(true); await manageWhitelist(f.client, "admin-123", "block", 42);
    expect(f.rows.get(42)?.ativo).toBe(false);
    await manageWhitelist(f.client, "admin-123", "unblock", 42);
    expect(f.rows.get(42)?.ativo).toBe(true);
  });
  it("does not report success for a missing whitelist", async () => {
    const f = fixture(true); await expect(manageWhitelist(f.client, "admin-123", "delete", 999)).rejects.toThrow("Missing row");
  });
});
