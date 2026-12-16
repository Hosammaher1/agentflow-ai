import { kinds, type Data, type Agent } from "../domain/model";
import { research } from "./research";
export const tasks = {
  marketing: "Draft a campaign email and request approval",
  research: "Compare onboarding trends across SaaS teams",
  operations: "Review the weekly support backlog",
};
export const failure = "Simulate a tool timeout";
const samples = {
  marketing: {
    started: "Composer · Drafting campaign email",
    finished: "Mail · Delivery simulated",
    result: "Campaign email sent in simulation. No email left this browser.",
  },
  operations: {
    started: "Tickets · Grouping support cases",
    finished: "Analysis ready",
    result:
      "12 open tickets grouped into 3 queues. Prioritize the 4 billing cases due today.",
  },
};
export function response(scenario: Agent["kind"], prompt: string) {
  return scenario === "research" ? research(prompt) : samples[scenario];
}
export function seed(now: number): Data {
  const agents: Agent[] = kinds.map((kind, i) => ({
    kind,
    id: kind,
    enabled: true,
    createdAt: now,
    name: ["Research Agent", "Marketing Agent", "Operations Agent"][i],
    description: [
      "Find patterns in market reports and turn them into recommendations.",
      "Prepare campaign emails and request approval before sending.",
      "Group incoming tickets and prioritize support work.",
    ][i],
  }));
  return { version: 1, agents, runs: [], approvals: [] };
}
