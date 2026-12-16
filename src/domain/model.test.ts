import { test, expect } from "vitest";
import { allowed, active } from "./transitions";
import { statuses, metrics, schema } from "./model";
import { sampleHistory } from "../test/sampleHistory";
const now = new Date(2026, 5, 15, 14).getTime();
test("U01 valid edges and terminal immutability", () => {
  expect(allowed("queued", "running")).toBe(true);
  expect(allowed("queued", "completed")).toBe(false);
  expect(allowed("awaiting_approval", "completed")).toBe(false);
  for (const s of statuses.filter((s) => !active(s)))
    for (const t of statuses) expect(allowed(s, t)).toBe(false);
});
test("U12 local grouping and zero denominator", () => {
  const d = schema.parse(sampleHistory(now));
  expect(metrics(d, now).days.map((x) => x.runs)).toEqual([
    7, 9, 5, 8, 4, 6, 3,
  ]);
  expect(metrics(d, now)).toMatchObject({
    total: 42,
    rate: 93,
    enabled: 3,
    pending: 0,
  });
  expect(metrics({ ...d, runs: [] }, now).rate).toBe(0);
});
test("U12 samples stay within local day at midnight", () => {
  const midnight = new Date(2026, 2, 9, 0, 0, 0).getTime();
  expect(
    metrics(sampleHistory(midnight), midnight).days.map((d) => d.runs),
  ).toEqual([7, 9, 5, 8, 4, 6, 3]);
});
