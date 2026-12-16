# AgentFlow AI

A browser-based operations console for people supervising automated work. Follow a task from queue to result, inspect a proposed email, and decide whether execution should continue.

![AgentFlow Overview with a seven-day activity chart and recent runs](docs/evidence/overview-1440.png)

## What can an operator do?

- Create, edit and disable agents with three simulated behaviors.
- Follow tool events and review an email before approving or rejecting it.
- Cancel work, retry a failed task and compare both attempts in searchable History.

![Marketing Playground paused for approval with the recipient, subject and body visible](docs/evidence/playground-1440.png)

[Approval queue](docs/evidence/approvals-1440.png) · [Mobile Playground](docs/evidence/playground-390.png) · [All 15 screenshots](docs/evidence) · [Case study](docs/portfolio.md)

**Demo mode** uses deterministic fixtures. No model, authentication, API, backend or email service is connected. Prompts and agent edits are stored in localStorage on this browser. Use sample data and one tab. Reset demo restores the original agents and run history.

## Run locally

Tested on Windows with Node 26.15 and npm 11.21. Use npm.cmd and npx.cmd in PowerShell if script execution is restricted.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. No environment variables are required.

## Try it

1. Select **Run an agent** from Overview. Choose the campaign suggestion and press **Run task**.
2. Inspect the timeline, recipient, subject and message. Reload while pending or switch to Approvals. Approve to simulate delivery, then inspect the result in History. Repeat and reject to compare the two paths.
3. Open Research Agent through Agents. Try “Analyze competitors to Notion”, “Market research for bicycles”, “Compare CRM pricing” or “Research community gardens”. Then run the timeout suggestion and retry. The failed attempt stays in History.
4. Cancel during execution or reload while running. Reload marks interrupted tasks failed and preserves pending decisions.

Research uses English keyword rules and repeatable mock data. Pricing takes priority over competitors and market research. The onboarding suggestion has its own example. Other topics receive a general research summary. Figures illustrate a workflow and do not represent live findings or vendor quotes.

## Engineering

React, strict TypeScript, Vite and Tailwind power the client. React Router handles navigation. Lucide icons accompany text labels. Native dialogs provide modal semantics. Recharts loads separately on Overview.

- `src/domain` defines Zod schemas, permitted transitions and KPI selectors. Success divides completed runs by all terminal runs. Activity groups starts by local day.
- `src/store` owns the Zustand session, agent edits and versioned hydration. Invalid snapshots restore fixtures with a notice.
- `src/simulation` supplies sample records, a clock and cancellable scheduler. Each agent has at most one active run. Decisions are keyed to the run.
- `src/features` shares timeline and approval views across five routes.

## Verification and deployment

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview -- --host 127.0.0.1
```

Playwright starts the built preview automatically. Close any existing server on port 4173 first. The evidence test captures all five routes under `docs/evidence` and checks selected axe rules. The release passed 17 unit and integration tests and 9 Chromium tests. See [verification notes](.orchestration/TEST_RESULTS.md) for scope.

For Vercel, import the repository root using the Vite preset. Use npm ci, npm run build and dist. The included rewrite supports direct navigation. After publishing, refresh /playground/marketing, /approvals and /history and repeat both decision paths. No deployment has been made.

[Case study and demo script](docs/portfolio.md) · [Design notes](docs/design.md)
