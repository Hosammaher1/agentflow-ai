// First match wins. A request for competitor pricing needs a cost comparison.
const intents = [
  {
    pattern:
      /\b(?:pricing|prices?|priced|costs?|fees?|discounts?|subscription (?:plans?|tiers?)|how much|cheaper|cheapest)\b/i,
    toolLabel: "Pricing comparison",
    action: "Checking sample prices and fees",
    summary: "Two offers compared",
    findings: (sample: number) => {
      const price = 20 + sample;
      return `Offer A costs $${price} per unit with no setup fee. Offer B costs $${price - 5} per unit plus $30 upfront. Both total $${price * 6} for six units. Above six, B costs less. Check what each offer includes before choosing.`;
    },
  },
  {
    pattern:
      /\b(?:competitors?|competitive|competition|competing|rivals?|alternatives? to|versus|vs|swot)\b/i,
    toolLabel: "Competitor analysis",
    action: "Mapping rival strengths and gaps",
    summary: "Two competitor profiles compared",
    findings: (sample: number) =>
      `In 20 sample interviews, ${11 + sample} preferred the established rival for its support network. The other ${9 - sample} favored a specialist for customization. Test whether faster support for custom requests would close the gap.`,
  },
  {
    pattern:
      /\b(?:markets?|marketplace|tam|industr(?:y|ies)|sectors?|demand|forecasts?|segmentation|target audience)\b/i,
    toolLabel: "Market research",
    action: "Reviewing sample demand by segment",
    summary: "Demand signals grouped by buyer type",
    findings: (sample: number, topic: string) => {
      const subject = topic
        .match(/\b(?:for|on|about|into) (.+)$/i)?.[1]
        ?.replace(/[?.!]+$/, "");
      const segment = subject ? ` about ${subject}` : "";
      return `Of 100 sample inquiries${segment}, ${60 + sample} came from first-time buyers and ${40 - sample} from repeat buyers. First-time buyers asked about total cost, while returning buyers prioritized availability. Test a cost guide with the larger segment.`;
    },
  },
  {
    pattern: /\b(?:onboarding|guided setup|account setup)\b/i,
    toolLabel: "Onboarding research",
    action: "Comparing sample activation times",
    summary: "Activation times compared",
    findings: () =>
      "Teams with guided setup activated in 2 days versus 5 days for self-service teams. Test a guided checklist next.",
  },
];

const general = {
  toolLabel: "General research",
  action: "Reviewing sample notes",
  summary: "Evidence and open questions summarized",
  findings: (sample: number) =>
    `Of 12 sample notes, ${6 + sample} agree on a recurring pattern, ${5 - sample} describe exceptions and one lacks context. Review the exceptions by date and source before treating the pattern as a trend.`,
};

export function research(prompt: string) {
  const topic = prompt.trim().replace(/\s+/g, " ");
  const matched =
    intents.find((intent) => intent.pattern.test(topic)) ?? general;
  // Pick a repeatable fixture variant without consuming randomness or storing the prompt elsewhere.
  let sample = 0;
  for (const char of topic.toLowerCase())
    sample = (sample * 31 + char.charCodeAt(0)) % 5;
  const shortTopic = topic.length > 72 ? topic.slice(0, 69) + "…" : topic;
  return {
    started: `${matched.toolLabel} · ${matched.action} — ${shortTopic}`,
    finished: `${matched.toolLabel} · ${matched.summary}`,
    result: `Demo data · ${matched.toolLabel} — “${topic}”\n\n${matched.findings(sample, topic)}`,
  };
}
