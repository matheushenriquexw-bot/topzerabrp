import { expect, it } from "vitest";
import { readAll } from "@/lib/read-all";
it("reads a complete history beyond the 1000-row API limit", async () => {
  const source = Array.from({ length: 1001 }, (_, id) => ({ id }));
  const rows = await readAll(async (from, to) => ({
    data: source.slice(from, to + 1),
    error: null,
  }));
  expect(rows).toHaveLength(1001);
  expect(rows.at(-1)?.id).toBe(1000);
});
it("surfaces a failed history page instead of silently losing rows", async () => {
  await expect(
    readAll(async () => ({ data: null, error: { message: "permission denied" } })),
  ).rejects.toThrow("permission denied");
});
