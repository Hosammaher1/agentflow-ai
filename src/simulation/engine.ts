import { session, record } from "../store/session";
import { active } from "../domain/transitions";
import type { Run, Approval } from "../domain/model";
import { failure, results, seed } from "./fixtures";
export function engine(
  state: ReturnType<typeof session>,
  now = Date.now,
  schedule = (fn: () => void, ms: number) => {
    const timer = setTimeout(fn, ms);
    return () => clearTimeout(timer);
  },
) {
  const { read, save } = state;
  const timers = new Map<string, () => void>();
  function clear(id: string) {
    timers.get(id)?.();
    timers.delete(id);
  }
  function later(id: string, ms: number) {
    clear(id);
    timers.set(
      id,
      schedule(() => {
        timers.delete(id);
        advance(id);
      }, ms),
    );
  }
  function replace(run: Run, approvals = read().approvals) {
    save({
      ...read(),
      runs: read().runs.map((r) => (r.id === run.id ? run : r)),
      approvals,
    });
  }
  function start(agentId: string, text: string, retryOf?: string) {
    const data = read(),
      agent = data.agents.find((a) => a.id === agentId),
      prompt = text.trim();
    if (!agent?.enabled) return "Enable this agent before starting.";
    if (!prompt) return "Enter a task.";
    if (data.runs.some((r) => r.agentId === agentId && active(r.status)))
      return "A run is already active.";
    if (
      retryOf &&
      !data.runs.some(
        (r) =>
          r.id === retryOf &&
          r.agentId === agentId &&
          r.status === "failed" &&
          r.prompt === prompt,
      )
    )
      return "Only failed runs can be retried.";
    const t = now(),
      id = crypto.randomUUID();
    const r: Run = {
      id,
      agentId,
      prompt,
      scenario: prompt === failure && !retryOf ? "failure" : agent.kind,
      status: "queued",
      createdAt: t,
      updatedAt: t,
      retryOf,
      events: [
        { id: id + "-0", type: "queued", timestamp: t, label: "Task queued" },
      ],
    };
    save({ ...data, runs: [r, ...data.runs] });
    later(id, 550);
  }
  function advance(id: string) {
    const r = read().runs.find((r) => r.id === id);
    if (!r) return;
    const t = now();
    if (r.status === "queued") {
      replace(record(r, t, "started", "Execution started", "running"));
      later(id, 650);
      return;
    }
    if (r.status !== "running") return;
    const last = r.events.at(-1)?.type;
    if (last === "started") {
      replace(
        record(
          r,
          t,
          "tool_started",
          {
            research: "Search · Reading market reports",
            marketing: "Composer · Drafting campaign email",
            operations: "Tickets · Grouping support cases",
            failure: "Connector · Reading sample data",
          }[r.scenario],
        ),
      );
      later(id, 1250);
      return;
    }
    if (r.scenario === "failure") {
      const error =
        "The sample connector timed out. Retry with the restored connection.";
      replace({ ...record(r, t, "failed", error, "failed"), error });
      return;
    }
    const sent = read().approvals.some(
      (a) => a.runId === id && a.status === "approved",
    );
    if (r.scenario === "marketing" && !sent) {
      const a: Approval = {
        id: crypto.randomUUID(),
        runId: id,
        createdAt: t,
        status: "pending",
        actionLabel: "Send campaign email",
        payload: {
          recipient: "team@example.com",
          subject: "A faster way to onboard your team",
          body: "Meet our new guided workspace. Invite your team, choose a template and launch your first project in minutes.",
        },
      };
      const ready = record(r, t, "tool_completed", "Composer · Draft ready");
      replace(
        record(
          ready,
          t,
          "approval_requested",
          "Waiting for human approval",
          "awaiting_approval",
        ),
        [a, ...read().approvals],
      );
      return;
    }
    if (last === "approved") {
      replace(record(r, t, "tool_started", "Mail · Simulating delivery"));
      later(id, 950);
      return;
    }
    const done = record(
      r,
      t,
      "tool_completed",
      sent ? "Mail · Delivery simulated" : "Analysis ready",
    );
    replace({
      ...record(done, t, "completed", "Run completed", "completed"),
      result: results[r.scenario],
    });
  }
  function resolve(id: string, status: "approved" | "rejected" | "cancelled") {
    const d = read(),
      r = d.runs.find((r) => r.id === id);
    if (!r || !active(r.status)) return;
    if (
      status !== "cancelled" &&
      (r.status !== "awaiting_approval" ||
        !d.approvals.some((a) => a.runId === id && a.status === "pending"))
    )
      return;
    clear(id);
    const t = now();
    const next = record(
      r,
      t,
      status,
      {
        approved: "Approved by operator",
        rejected: "Rejected by operator",
        cancelled: "Run cancelled",
      }[status],
      status === "approved" ? "running" : status,
    );
    replace(
      next,
      d.approvals.map((a) =>
        a.runId === id && a.status === "pending"
          ? { ...a, status, resolvedAt: t }
          : a,
      ),
    );
    if (status === "approved") later(id, 550);
  }
  function dispose() {
    for (const id of timers.keys()) clear(id);
  }
  return {
    ...state,
    start,
    resolve,
    dispose,
    reset() {
      dispose();
      save(seed(now()));
    },
  };
}
