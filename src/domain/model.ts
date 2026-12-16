import { z } from "zod";
import { active } from "./transitions";
export const kinds = ["research", "marketing", "operations"] as const;
export const statuses = [
  "queued",
  "running",
  "awaiting_approval",
  "completed",
  "failed",
  "cancelled",
  "rejected",
] as const;
const str = z.string().trim().min(1);
const time = z.number().int().min(0).max(8640000000000000);
const agent = z.object({
  id: str,
  name: str,
  description: str,
  kind: z.enum(kinds),
  enabled: z.boolean(),
  createdAt: time,
});
const event = z.object({
  id: str,
  timestamp: time,
  type: z.enum([
    "queued",
    "started",
    "tool_started",
    "tool_completed",
    "approval_requested",
    "approved",
    "rejected",
    "completed",
    "failed",
    "cancelled",
  ]),
  label: str,
});
const run = z.object({
  id: str,
  agentId: str,
  prompt: str,
  scenario: z.enum([...kinds, "failure"]),
  status: z.enum(statuses),
  createdAt: time,
  updatedAt: time,
  finishedAt: time.optional(),
  events: z.array(event).min(1),
  result: str.optional(),
  error: str.optional(),
  retryOf: str.optional(),
});
const approval = z.object({
  id: str,
  runId: str,
  actionLabel: str,
  payload: z.object({ recipient: str, subject: str, body: str }),
  status: z.enum(["pending", "approved", "rejected", "cancelled"]),
  createdAt: time,
  resolvedAt: time.optional(),
});
export type Agent = z.infer<typeof agent>;
export type Run = z.infer<typeof run>;
export type Approval = z.infer<typeof approval>;
export type Step = Run["events"][number]["type"];
function unique(ids: string[]) {
  return new Set(ids).size === ids.length;
}
export const schema = z
  .object({
    version: z.literal(1),
    agents: z.array(agent).min(1),
    runs: z.array(run),
    approvals: z.array(approval),
  })
  .refine(({ agents, runs, approvals }) => {
    const live = runs.filter((r) => active(r.status));
    return (
      unique(agents.map((a) => a.id)) &&
      unique(runs.map((r) => r.id)) &&
      unique(live.map((r) => r.agentId)) &&
      unique(approvals.map((a) => a.runId)) &&
      unique(approvals.map((a) => a.id)) &&
      approvals.every((a) => runs.some((r) => r.id === a.runId)) &&
      runs.every((r) => {
        const a = agents.find((a) => a.id === r.agentId);
        const pending = approvals.some(
          (p) => p.runId === r.id && p.status === "pending",
        );
        return (
          a &&
          (!active(r.status) || a.enabled) &&
          pending === (r.status === "awaiting_approval") &&
          active(r.status) === (r.finishedAt === undefined) &&
          unique(r.events.map((e) => e.id))
        );
      })
    );
  });
export type Data = z.infer<typeof schema>;
export function metrics({ agents, runs, approvals }: Data, now: number) {
  const terminal = runs.filter((r) => !active(r.status));
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(now);
    day.setDate(day.getDate() + i - 6);
    return {
      day: day.toLocaleDateString("en-US", { weekday: "short" }),
      runs: runs.filter(
        (r) => new Date(r.createdAt).toDateString() === day.toDateString(),
      ).length,
    };
  });
  return {
    total: runs.length,
    rate: terminal.length
      ? Math.round(
          (100 * terminal.filter((r) => r.status === "completed").length) /
            terminal.length,
        )
      : 0,
    pending: approvals.filter((p) => p.status === "pending").length,
    enabled: agents.filter((a) => a.enabled).length,
    days,
  };
}
