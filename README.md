# AgentFlow AI

**[Open the live demo](https://agentflow-ai-kappa.vercel.app)** · [Portfolio case study](docs/portfolio.md)

A browser-based operations console for people supervising automated work. Follow a task from queue to result, inspect a proposed email, and decide whether execution should continue.

![Overview after one local research task](docs/evidence/overview-1440.png)

A [new workspace](docs/evidence/first-launch-1440.png) has three ready-to-use agents and zero runs or decisions. The first task creates the first point in the seven-day chart. Your browser keeps its own history.

## What can an operator do?

- Create, edit and disable agents with three simulated behaviors.
- Follow tool events and review an email before approving or rejecting it.
- Cancel work, retry a failed task and compare both attempts in searchable History.

![Marketing Playground paused for approval with the recipient, subject and body visible](docs/evidence/playground-1440.png)

[Approval queue](docs/evidence/approvals-1440.png) · [Mobile Playground](docs/evidence/playground-390.png) · [All screenshots](docs/evidence) · [Case study](docs/portfolio.md)

**Demo mode** uses deterministic fixtures. No model, authentication, API, backend or email service is connected. Use fictional prompts and one tab. The app stores prompts, results and agent edits in localStorage. **Reset demo** asks for confirmation, then clears all runs, decisions and custom agents and restores the three defaults. Upgrading automatically removes legacy numbered sample runs and their approvals while keeping operator-created work.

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
- `src/store` owns the Zustand session, agent edits and versioned hydration. Invalid snapshots restore the clean workspace with a notice.
- `src/simulation` supplies demo responses, a clock and cancellable scheduler. Each agent has at most one active run. Decisions are keyed to the run. Historical sample records live only in `src/test`.
- `src/features` shares timeline and approval views across five routes.

## Verification and deployment

The [production verification run](https://github.com/Hosammaher1/agentflow-ai/actions/runs/50030441690) passed 24 unit and integration tests and 15 Chromium tests against the live Vercel demo. [Browse 18 screenshots](docs/evidence).

```sh
npm run lint
npm run typecheck
npm run test
npm run build
npx playwright install chromium
npm run test:e2e
npm run preview -- --host 127.0.0.1
```

Playwright starts the built preview automatically on port 4173. Keep that port free during testing. Each test uses isolated browser storage. The evidence test writes screenshots for first launch and all five routes to `docs/evidence` at 1440, 768 and 390 pixels. It checks overflow, focus, selected axe rules and unexpected network requests. The [Chromium workflow](.github/workflows/qa.yml) repeats the checks on a public Linux runner. See [verification notes](.orchestration/TEST_RESULTS.md) for results and limits.

The [Vercel configuration](vercel.json) uses the Vite preset, runs `npm run build` and serves `dist`. Its SPA rewrite supports direct navigation to all five routes. To repeat the browser suite after deployment, run **Chromium QA** on main with the public AgentFlow Vercel origin in `production_url`. Leave that field empty to test the local production preview.

[Case study and demo script](docs/portfolio.md) · [Design notes](docs/design.md)
