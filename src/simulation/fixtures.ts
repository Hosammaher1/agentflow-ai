import { kinds, type Data, type Run, type Agent } from "../domain/model";
export const tasks = {
  marketing: "Draft a campaign email and request approval",
  research: "Compare onboarding trends across SaaS teams",
  operations: "Review the weekly support backlog",
};
export const failure = "Simulate a tool timeout";
export const results = {
  research:
    "Teams with guided setup activated in 2 days versus 5 days for self-service teams. Test a guided checklist next.",
  marketing: "Campaign email sent in simulation. No email left this browser.",
  operations:
    "12 open tickets grouped into 3 queues. Prioritize the 4 billing cases due today.",
};
export function seed(now: number): Data {
  const agents: Agent[] = kinds.map((kind, i) => ({
    kind,
    id: kind,
    enabled: true,
    createdAt: now - 8 * 86400000,
    name: ["Research Agent", "Marketing Agent", "Operations Agent"][i],
    description: [
      "Find patterns in market reports and turn them into recommendations.",
      "Prepare campaign emails and request approval before sending.",
      "Group incoming tickets and prioritize support work.",
    ][i],
  }));
  const runs: Run[] = [];
  [3, 6, 4, 8, 5, 9, 7].forEach((count, offset) => {
    for (let i = 0; i < count; i++) {
      const date = new Date(now);
      date.setDate(date.getDate() - offset);
      date.setHours(0, 0, 0, 0);
      const midnight = date.getTime();
      const until = offset ? date.setHours(20, 0, 0, 0) : now;
      const end =
        midnight + Math.floor(((until - midnight) * (count - i)) / (count + 1));
      const kind = i % 2 ? "operations" : "research";
      const failed = offset > 0 && i === 3 && offset % 2 === 0;
      const id = "sample-" + runs.length;
      const status = failed ? "failed" : "completed";
      const start = Math.max(midnight, end - 4200 - i * 310);
      const topics =
        kind === "research"
          ? [
              "Compare activation by team size",
              "Review guided setup performance",
              "Summarize trial onboarding feedback",
              "Assess product adoption signals",
              "Find friction in account setup",
            ]
          : [
              "Triage priority support tickets",
              "Group unresolved billing cases",
              "Audit the response queue",
              "Prepare a support handoff",
            ];
      runs.push({
        id,
        agentId: kind,
        scenario: failed ? "failure" : kind,
        prompt: failed
          ? failure
          : topics[(offset + Math.floor(i / 2)) % topics.length],
        status,
        createdAt: start,
        updatedAt: end,
        finishedAt: end,
        ...(failed
          ? { error: "Data source timed out." }
          : { result: results[kind] }),
        events: [
          { id: "q", timestamp: start, type: "queued", label: "Task queued" },
          {
            id: "s",
            timestamp: Math.min(end, start + 400),
            type: "started",
            label: "Run started",
          },
          {
            id: "t",
            timestamp: Math.min(end, start + 800),
            type: "tool_started",
            label: "Reading sample records",
          },
          {
            id: "e",
            timestamp: end,
            type: status,
            label: failed ? "Source timed out" : "Analysis complete",
          },
        ],
      });
    }
  });
  return { version: 1, agents, runs, approvals: [] };
}
