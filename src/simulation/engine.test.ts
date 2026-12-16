import { beforeEach, afterEach, vi, test, expect } from "vitest";
import { engine } from "./engine";
import { session } from "../store/session";
import { failure } from "./fixtures";
let x: ReturnType<typeof engine>;
const latest = () => x.read().runs[0];
const reload = () => {
  x?.dispose();
  x = engine(session(localStorage, Date.now));
};
beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  reload();
});
afterEach(() => {
  x.dispose();
  vi.useRealTimers();
});
test("U02 U03 guard inputs and complete research", () => {
  x.toggle("research");
  expect(x.start("research", "task")).toMatch(/Enable/);
  x.toggle("research");
  expect(x.start("research", " ")).toMatch(/Enter/);
  x.start("research", "task");
  expect(x.toggle("research")).toMatch(/cancel/);
  expect(x.start("research", "again")).toMatch(/active/);
  vi.runAllTimers();
  expect(latest().events.map((e) => e.type)).toEqual([
    "queued",
    "started",
    "tool_started",
    "tool_completed",
    "completed",
  ]);
  expect(latest().result).toBeTruthy();
});
test.each(["approved", "rejected", "cancelled"] as const)(
  "U04-U07 U09 %s once across reload",
  (decision) => {
    x.start("marketing", "task");
    vi.runAllTimers();
    reload();
    const { id } = latest();
    expect(latest().status).toBe("awaiting_approval");
    expect(latest().result).toBeUndefined();
    expect(latest().events.some((e) => e.label.includes("Mail"))).toBe(false);
    x.resolve(id, decision);
    x.resolve(id, "approved");
    vi.runAllTimers();
    reload();
    expect(x.read().approvals.map((a) => a.status)).toEqual([decision]);
    expect(latest().status).toBe(
      decision === "approved" ? "completed" : decision,
    );
    expect(
      latest().events.filter((e) => e.label === "Mail · Delivery simulated"),
    ).toHaveLength(decision === "approved" ? 1 : 0);
    expect(Boolean(latest().result)).toBe(decision === "approved");
  },
);
test("U07 U10 U11 cancellation, interrupted run and reset clear timers", () => {
  x.start("research", "test");
  vi.advanceTimersByTime(700);
  x.resolve(latest().id, "cancelled");
  expect(vi.getTimerCount()).toBe(0);
  vi.runAllTimers();
  expect(latest().status).toBe("cancelled");
  x.start("research", "test");
  vi.advanceTimersByTime(700);
  reload();
  expect(latest().error).toMatch(/interrupted/);
  x.start("operations", "new");
  x.reset();
  expect(vi.getTimerCount()).toBe(0);
  expect(x.read().runs).toHaveLength(42);
});
test("U08 retry links new successful run", () => {
  x.start("research", failure);
  vi.runAllTimers();
  const old = latest();
  expect(old.status).toBe("failed");
  x.start("research", failure, old.id);
  vi.runAllTimers();
  expect(latest()).toMatchObject({ retryOf: old.id, status: "completed" });
  expect(x.read().runs[1]).toEqual(old);
});
