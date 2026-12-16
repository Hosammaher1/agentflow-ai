import { beforeEach, afterEach, vi, test, expect } from "vitest";
import { engine } from "./engine";
import { session } from "../store/session";
import { failure } from "./fixtures";
import { research } from "./research";
import { sampleHistory } from "../test/sampleHistory";
import { metrics } from "../domain/model";
test("R01 handles overlapping and unrelated keywords", () => {
  expect(research("Compare market growth in Europe and Asia").result).toContain(
    "sample inquiries",
  );
  expect(research("Competitor pricing for team plans").result).toContain(
    "setup fee",
  );
  expect(research("Compare community garden plans").result).toContain(
    "sample notes",
  );
  expect(
    research("Compare onboarding trends across SaaS teams").result,
  ).toContain("guided setup");
  expect(
    research("Market research for bicycles").result.split("\n\n")[1],
  ).not.toEqual(research("Market research for coffee").result.split("\n\n")[1]);
});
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
test("QA02 fresh workspace and migration preserve only operator activity", () => {
  expect(metrics(x.read(), Date.now())).toMatchObject({
    total: 0,
    rate: 0,
    pending: 0,
    enabled: 3,
  });
  x.edit({ name: "Analyst", description: "My agent", kind: "research" });
  x.start("research", "Research solar energy");
  x.start("marketing", "Review a draft");
  vi.runAllTimers();
  const local = x.read();
  x.save({
    ...local,
    runs: [...local.runs, ...sampleHistory(Date.now()).runs],
  });
  reload();
  expect(x.read()).toEqual(local);
  expect(metrics(x.read(), Date.now())).toMatchObject({
    total: 2,
    rate: 100,
    pending: 1,
    enabled: 4,
  });
  reload();
  expect(x.read()).toEqual(local);
  x.reset();
  reload();
  expect(x.read().agents).toHaveLength(3);
  expect(x.read().runs).toEqual([]);
  expect(x.read().approvals).toEqual([]);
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
  expect(x.read().runs).toHaveLength(0);
  expect(x.read().approvals).toHaveLength(0);
});
test.each([
  ["Analyze competitors to Notion", /competitor/i],
  ["Market research for solar panels", /market/i],
  ["Compare PRICING across rival CRM plans", /pric/i],
  ["Research community gardens", /research/i],
] as const)("R01 aligns tool events and results for %s", (prompt, expected) => {
  x.start("research", prompt);
  vi.runAllTimers();
  const run = latest();
  expect(run.status).toBe("completed");
  const tools = run.events.filter((e) => e.type.startsWith("tool_"));
  expect(tools).toHaveLength(2);
  for (const tool of tools) expect(tool.label).toMatch(expected);
  expect(run.result).toMatch(/demo data/i);
  expect(run.result).toContain(prompt);
  expect(run.result).not.toMatch(/guided setup/i);
  reload();
  expect(latest()).toEqual(run);
  x.start("research", prompt);
  vi.runAllTimers();
  expect(latest().result).toBe(run.result);
  expect(latest().events.map((e) => e.label)).toEqual(
    run.events.map((e) => e.label),
  );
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
